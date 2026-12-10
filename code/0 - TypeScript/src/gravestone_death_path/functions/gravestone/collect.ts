import { Block, EntityComponentTypes, EquipmentSlot, Player } from "@minecraft/server"
import { apiScoreboard } from "../../../0-lib/math/scoreboard"
import { cacheDeathPathBykey } from "../deathPath/locator"
import { apiConfigAdmin } from "../../lib/configAdmin"
import { apiWarn } from "../../../0-lib/player/warn"
import { apiConfig } from "../../lib/player/config"
import { equippableSlotsIds } from "./saveItens"

export function collectGravestone(block: Block, player: Player): void {
  const gravestoneEntity = block.dimension.getEntities({type: "gravestone_death_path:gravestone_entity", location: block.bottomCenter(), maxDistance: 0.5, closest: 1})[0]
  if(gravestoneEntity == undefined){
    block.setPermutation(block.permutation.withState("gravestone_death_path:breakable", true))
    return apiWarn.notify(player, "block.warn.gravestone_death_path:gravestone.already_collected", {sound: "warn.ender_addon_pack:pop"})
  }

  const playerEquip = player.getComponent(EntityComponentTypes.Equippable)
  const playerInv = player.getComponent(EntityComponentTypes.Inventory)?.container
  const gravestoneInv = gravestoneEntity?.getComponent(EntityComponentTypes.Inventory)?.container

  if(!playerEquip || !playerInv || !gravestoneInv) return

  const item = playerEquip.getEquipment(EquipmentSlot.Mainhand)
  if(apiConfigAdmin.get("needKey")){
    if(item?.hasTag("gravestone_death_path:gravestone_key") != true) return apiWarn.notify(player, "block.warn.gravestone_death_path:collect.key.need_key", {sound: "warn.ender_addon_pack:bass"})

    const pos = (r => typeof r != "object" ? undefined : r)(item.getDynamicProperty("last"))
    if(!pos) return apiWarn.notify(player, "item.warn.gravestone_death_path:key.corrupted", {sound: "warn.ender_addon_pack:break"})

    if(block.x != pos.x || block.y != pos.y || block.z != pos.z) return apiWarn.notify(player, "block.warn.gravestone_death_path:collect.key.other_gravestone", {sound: "warn.ender_addon_pack:bass"})

    playerEquip.setEquipment(EquipmentSlot.Mainhand, undefined)
  } else if(item?.hasTag("gravestone_death_path:gravestone_key") == true){
    const pos = (r => typeof r != "object" ? undefined : r)(item.getDynamicProperty("last"))
    if(!pos) return apiWarn.notify(player, "item.warn.gravestone_death_path:key.corrupted", {sound: "warn.ender_addon_pack:break"})

    if(block.x != pos.x || block.y != pos.y || block.z != pos.z) return apiWarn.notify(player, "block.warn.gravestone_death_path:collect.key.other_gravestone", {sound: "warn.ender_addon_pack:bass"})

    playerEquip.setEquipment(EquipmentSlot.Mainhand, undefined)
  }

  // Delete Death Path Cache
  if(item){
    cacheDeathPathBykey.delete(`${player.id}${item.getLore()[0] ?? ""}`)
  } else {
    for(const key of cacheDeathPathBykey.keys()){
      if(key.startsWith(player.id)) cacheDeathPathBykey.delete(key)
    }
  }

  // Transfer the old items to the same slots before de death
  for(let i = 0; i < playerInv.size; i++){
    const graveI = gravestoneInv.getItem(i)
    const playerI = playerInv.getItem(i)

    if(playerI != undefined && graveI != undefined){
      gravestoneInv.setItem(i, playerI)
    }
    if(graveI != undefined){
      playerInv.setItem(i, graveI)
      playerI == undefined && gravestoneInv.setItem(i, undefined)
    }
  }

  equippableSlotsIds.forEach((slot, i) => {
    const graveItem = gravestoneInv.getItem(i +95)
    if(graveItem){
      const playerItem = playerEquip.getEquipment(slot)
      playerEquip.setEquipment(slot, graveItem)

      if(playerItem){
        // Item Swapping
        gravestoneInv.setItem(i +95, playerItem)
      } else { gravestoneInv.setItem(i +95, undefined) }
    }
  })

  // Return the items that were replaced with the gravestone items
  for(let i = 0; i < gravestoneInv.size; i++){
    const item = gravestoneInv.getItem(i)
    if(item == undefined) continue

    const returned = playerInv.addItem(item)
    if(returned == undefined) continue

    // Se o jogo não consegue adicionar o item ao inventario o addItem retorna o proprio item, permitindo eu dar spawn nele
    player.dimension.spawnItem(item, block.center())
  }

  // Transfer Xp to player
  const xp = (r => typeof r != "number" ? 0 : r)(gravestoneEntity.getProperty("gravestone_death_path:xp"))
  player.addExperience(xp)

  // Remove gravestone from the player Score Info
  apiScoreboard.setScore(`gravestone_death_path:${player.id}`, `${block.x},${block.y},${block.z}`, undefined)

  // Drop the gravestone Item if enabled on the config
  if(apiConfig.get(player, "dropGrave")){
    const graveItem = block.getItemStack()
    graveItem && block.dimension.spawnItem(graveItem, {x: block.x +0.5, y: block.y, z: block.z +0.5})
  }
  block.setType("minecraft:air")
  block.dimension.playSound("block.gravestone_death_path:gravestone.open", block.location)

  gravestoneEntity.remove()
}