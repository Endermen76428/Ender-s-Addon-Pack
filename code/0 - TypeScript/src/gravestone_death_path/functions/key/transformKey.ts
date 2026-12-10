import { Entity, EntityComponentTypes, ItemStack, Player, system } from "@minecraft/server"

const minDistance = 0.75 * 0.75

let started = false
const keysList: { [key: string]: [Entity, ItemStack] } = {}
const pearlsList: { [key: string]: [Entity, ItemStack] } = {}

function loop(): void {
  let executed = false
  const keys = Object.entries(keysList)
  for(let i = 0, len = keys.length; i < len; i++){
    executed = true // Coloca pra true para o codigo saber se ainda tem algum chave no sistema, se não vai desligar o loop

    const [keyId, keyInfo] = keys[i] ?? []
    if(keyId == undefined || keyInfo == undefined) continue

    const [keyEntity, keyItem] = keyInfo
    if(keyEntity.isValid == false){
      delete keysList[keyId]
      continue
    }

    const pearls = Object.entries(pearlsList)
    for(let i2 = 0, len2 = pearls.length; i2 < len2; i2++){
      const [pearlId, pearlInfo] = pearls[i2] ?? []
      if(pearlId == undefined || pearlInfo == undefined) continue

      const [pearlEntity, pearlItem] = pearlInfo
      if(pearlId == undefined || pearlEntity == undefined) continue
      if(pearlEntity.isValid == false){
        delete pearlsList[pearlId]
        continue
      }
      if(keyEntity.dimension.id != pearlEntity.dimension.id) continue

      const disx = pearlEntity.location.x - keyEntity.location.x, disy = pearlEntity.location.y - keyEntity.location.y, disz = pearlEntity.location.z - keyEntity.location.z
      if(disx * disx + disy * disy + disz * disz > minDistance) continue

      const tpKey = new ItemStack("gravestone_death_path:gravestone_key_tp")

      tpKey.setLore(keyItem.getLore())
      tpKey.setDynamicProperty("last", keyItem.getDynamicProperty("last"))
      tpKey.setDynamicProperty("lastD", keyItem.getDynamicProperty("lastD"))
      tpKey.setDynamicProperty("owner", keyItem.getDynamicProperty("owner"))
      keyEntity.dimension.spawnItem(tpKey, keyEntity.location)
      keyEntity.dimension.playSound("item.gravestone_death_path:gravestone_key.tp.craft", keyEntity.location)

      keyEntity.remove()
      if(pearlItem.amount > 1){
        pearlItem.amount--
        pearlEntity.dimension.spawnItem(pearlItem, pearlEntity.location)
        pearlEntity.remove()
      } else {
        pearlEntity.remove()
      }
      break
    }
  }

  if(executed == false){
    started = false
    return
  }

  system.runTimeout(() => loop(), 5)
}

export function transformIntoTpKey(player: Player, itemsEntity: Entity[]): void {
  let isKey = false
  for(let i = 0, len = itemsEntity.length; i < len; i++){
    const entity = itemsEntity[i]
    if(entity == undefined || entity.isValid == false) continue

    const item = entity.getComponent(EntityComponentTypes.Item)?.itemStack
    if(item == undefined) continue

    if(item.typeId == "minecraft:ender_pearl"){
      pearlsList[entity.id] = [entity, item]
    } else {
      isKey = true
      keysList[entity.id] = [entity, item]
    }
  }

  if(isKey && started == false){
    started = true
    loop()
  }
}