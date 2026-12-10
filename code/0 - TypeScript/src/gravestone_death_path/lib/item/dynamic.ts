import { world, ItemStack, Player, Vector3 } from "@minecraft/server"
import { DimensionsHash } from "../../functions/deathPath/tracking"
import { apiConfigAdmin } from "../configAdmin"

export const apiItemDynamic = new class apiItemDynamic {
  transferDeathPath(player: Player, item: ItemStack, lastPos: Vector3): void {
    const count = (r => typeof r != "number" ? 0 : r)(player.getDynamicProperty("count"))

    // Get the index of the oldest location to be easier to make some math later
    item.setDynamicProperty("first", (r => r > 300 ? r -300 : 1)(count))
    item.setDynamicProperty("last", lastPos)
    item.setDynamicProperty("lastD", DimensionsHash.get(player.dimension.id))
    item.setDynamicProperty("owner", Number(player.id))

    const ids = player.getDynamicPropertyIds()

    if(apiConfigAdmin.get("path") == false){
      // Trasnfer all locations to item
      for(let i = 0, len = ids.length; i < len; i++){
        const id = ids[i]
        if(id == undefined) continue
        if(id.startsWith("p:") == false) continue

        item.setDynamicProperty(id, player.getDynamicProperty(id))
        player.setDynamicProperty(id, undefined)
      }

      // Save the last location before the death
      item.setDynamicProperty(`p:${count +1}`, {x: Math.floor(lastPos.x), y: Math.floor(lastPos.y), z: Math.floor(lastPos.z)})
      item.setDynamicProperty(`p:${count +1}.5`, DimensionsHash.get(player.dimension.id))
    } else {
      // Apaga qualquer ponto que tenha restado no jogador, para caso ele possua algo depois que a config for ativada
      for(let i = 0, len = ids.length; i < len; i++){
        const id = ids[i]
        if(id == undefined) continue
        if(id.startsWith("p:") == false) continue

        player.setDynamicProperty(id, undefined)
      }
    }

    // Reset the tracking system
    player.setDynamicProperty("count", undefined)
  }

  getDeathPath(item: ItemStack): DeathPathPoint[] {
    const info: DeathPathPoint[] = []
    const first = (r => typeof r != "number" ? 1 : r)(item.getDynamicProperty("first"))

    for(let i = first; i < first +300; i++){
      const pos = item.getDynamicProperty(`p:${i}`)
      if(typeof pos != "object") break

      const dimension = item.getDynamicProperty(`p:${i}.5`)
      if(typeof dimension != "number") break

      info.push({pos, dimension})
    }
    return info
  }

  getKeyOwner(item: ItemStack): number | undefined {
    const dynamic = item.getDynamicProperty("owner")
    return typeof dynamic == "number" ? dynamic : undefined
  }
}

export interface DeathPathPoint {
  pos: Vector3,
  dimension: number
}