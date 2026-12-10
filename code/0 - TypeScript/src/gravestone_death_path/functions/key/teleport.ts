import { Container, Dimension, ItemStack, Player, system, Vector3, world } from "@minecraft/server"
import { apiConfigAdmin } from "../../lib/configAdmin"
import { HashDimensions } from "../deathPath/tracking"
import { apiWarn } from "../../../0-lib/player/warn"

const teleporting: { [key: string]: true } = {} // Player Id

export function teleportToGravestone(player: Player, item: ItemStack): void {
  if(!apiConfigAdmin.get("teleport")) return apiWarn.notify(player, "item.warn.gravestone_death_path:key.teleport_disabled", {sound: "warn.ender_addon_pack:break"})
  if(teleporting[player.id] == true) return

  const inv = player.getComponent("inventory")?.container
  if(!inv) return

  const lastPos = (r => typeof r != "object" ? undefined : r)(item.getDynamicProperty("last"))
  const lastDimension = (r => typeof r != "number" ? undefined : HashDimensions.get(r))(item.getDynamicProperty("lastD"))
  if(lastPos == undefined || lastDimension == undefined) return apiWarn.notify(player, "item.warn.gravestone_death_path:key.corrupted", {sound: "warn.ender_addon_pack:break"})

  teleporting[player.id] = true
  player.dimension.spawnParticle("gravestone_death_path:teleport_particle", player.location)
  teleportWait(player, inv, {x: lastPos.x +0.5, y: lastPos.y +0.5, z: lastPos.z +0.5}, world.getDimension(lastDimension))
  system.runTimeout(() => player.dimension.playSound("item.gravestone_death_path:gravestone_key.teleporting", player.location), 10)

  // player.teleport({x: lastPos.x +0.5, y: lastPos.y +0.5, z: lastPos.z +0.5}, {dimension: world.getDimension(lastDimension)})
  // apiWarn.playSound(player, "item.gravestone_death_path:gravestone_key.teleporting", {delaySound: 5})
  // particle: {id: "gravestone_death_path:teleport_particle", pos: center}, delayParticle: 5
}

function teleportWait(player: Player, inv: Container, pos: Vector3, dimension: Dimension, execution = 0): void {
  if(inv.getItem(player.selectedSlotIndex)?.typeId != "gravestone_death_path:gravestone_key_tp"){
    apiWarn.notify(player, "item.warn.gravestone_death_path:key.teleport_cancelled", {sound: "warn.ender_addon_pack:bass"})
    delete teleporting[player.id]
    return
  }

  if(execution > 2){
    delete teleporting[player.id]
    player.teleport(pos, {dimension})
    system.runTimeout(() => player.dimension.playSound("item.gravestone_death_path:gravestone_key.teleport", pos), 5)
    return
  }

  system.runTimeout(() => {
    teleportWait(player, inv, pos, dimension, execution +1)
  }, 20)
}