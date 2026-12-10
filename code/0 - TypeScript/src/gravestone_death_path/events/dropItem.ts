import { transformIntoTpKey } from "../functions/key/transformKey"
import { apiConfigAdmin } from "../lib/configAdmin"
import { Player, world } from "@minecraft/server"

world.afterEvents.entityItemDrop.subscribe(({entity, items}) => {
  if(entity instanceof Player == false) return
  if(!apiConfigAdmin.get("teleport")) return
  transformIntoTpKey(entity, items)
}, {entityFilter: {type: "minecraft:player"}, itemFilter: {includeTypes: ["gravestone_death_path:gravestone_key", "minecraft:ender_pearl"]}})