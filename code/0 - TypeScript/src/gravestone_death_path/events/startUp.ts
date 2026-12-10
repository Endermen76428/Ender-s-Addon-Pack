import { CommandPermissionLevel, CustomCommandStatus, Player, system, world } from "@minecraft/server"
import { apiTracking, gravestoneFuncPathTracker } from "../functions/deathPath/tracking"
import { showConfigAdminPanel, showConfigPanel } from "../functions/config"
import { collectGravestone } from "../functions/gravestone/collect"
import { deathPathLocator } from "../functions/deathPath/locator"
import { teleportToGravestone } from "../functions/key/teleport"
import { apiScoreboard } from "../../0-lib/math/scoreboard"
import { addToGlobalLoop } from "../../1-bacs/globalLoop"
import { apiConfigAdmin } from "../lib/configAdmin"
import { apiWarn } from "../../0-lib/player/warn"
import { apiConfig } from "../lib/player/config"
import { apiTimer } from "../lib/player/timer"

system.run(() => { world.gameRules.keepInventory = true })
export let usedOnBlock = false

system.beforeEvents.startup.subscribe(({blockComponentRegistry: customB, itemComponentRegistry: customI, customCommandRegistry: customC}) => {
  customI.registerCustomComponent("gravestone_death_path:gravestone_key", {
    onUseOn({source: player, itemStack: item, block}){
      usedOnBlock = true

      if(!(player instanceof Player)) return
      if(block.hasTag("gravestone_death_path:gravestone")) return

      const keyOwner = item.getDynamicProperty("owner")
      if(typeof keyOwner != "number") return apiWarn.notify(player, "item.warn.gravestone_death_path:key.corrupted", {sound: "warn.ender_addon_pack:break"})

      if(keyOwner != Number(player.id)) return apiWarn.notify(player, "item.warn.gravestone_death_path:key.invalid_owner", {sound: "warn.ender_addon_pack:bass"})

      if(player.isSneaking) return
      if(!apiTimer.checkCooldown(player, "timer:key").finished && !player.hasTag("dev")) return
      apiTimer.setCooldown(player, "timer:key", 5)

      deathPathLocator.start(player, item, block)
    },

    onUse({source: player, itemStack: item}){
      system.run(() => {
        // Reset the variable for the next use
        if(usedOnBlock){
          usedOnBlock = false
          return
        }

        item?.typeId == "gravestone_death_path:gravestone_key_tp" && teleportToGravestone(player, item)
      })
    }
  })
  customI.registerCustomComponent("gravestone_death_path:gravestone_key_tp", {
    onUseOn({source: player, itemStack: item}){
      item && player instanceof Player && teleportToGravestone(player, item)
    }, // Só pra ter a animação de interagir com blocos
    onUse({source: player, itemStack: item}){
      item && teleportToGravestone(player, item)
    }
  })

  customB.registerCustomComponent("gravestone_death_path:collect", {
    onPlayerInteract: ({block, player}) => {
      if(!player || !player.isValid) return

      if(apiConfigAdmin.get("owner") == true){
        const blockId = `${block.x},${block.y},${block.z}`
        const score = apiScoreboard.getObj(`gravestone_death_path:${player.id}`)
        if(!score.hasParticipant(blockId)) return apiWarn.notify(player, "block.warn.gravestone_death_path:gravestone.collect.other_owner", {sound: "warn.ender_addon_pack:bass"})
      }

      collectGravestone(block, player)
    }
  })

  customC.registerCommand({
    name: "eap:config",
    description: "commands.gravestone_death_path.config",
    permissionLevel: CommandPermissionLevel.Any,
    cheatsRequired: false
  },
  ({sourceEntity}) => {
    sourceEntity instanceof Player && system.run(() => { showConfigPanel(sourceEntity) })
    return { status: CustomCommandStatus.Success }
  })
  customC.registerCommand({
    name: "eap:configadm",
    description: "commands.gravestone_death_path.config_adm",
    permissionLevel: CommandPermissionLevel.Any,
    cheatsRequired: false
  },
  ({sourceEntity}) => {
    sourceEntity instanceof Player && system.run(() => { showConfigAdminPanel(sourceEntity) })
    return { status: CustomCommandStatus.Success }
  })
})

// Load Cache on /reload
system.run(() => {
  apiConfigAdmin.load()

  const pathEnabled = apiConfigAdmin.get("path") == false
  if(pathEnabled){
    addToGlobalLoop("gravestonePathTracker")
    gravestoneFuncPathTracker.loadPlayers()
  }

  world.getAllPlayers().forEach(player => {
    apiConfig.load(player)
    pathEnabled && apiTracking.load(player)
  })
})