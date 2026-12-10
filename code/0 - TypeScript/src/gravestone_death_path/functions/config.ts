import { ModalFormData } from "@minecraft/server-ui"
import { apiConfigAdmin } from "../lib/configAdmin"
import { apiWarn } from "../../0-lib/player/warn"
import { Player, world } from "@minecraft/server"
import { apiConfig } from "../lib/player/config"

export function showConfigPanel(player: Player): void {
  const config = apiConfig.getAll(player)

  new ModalFormData()
  .title("ui.gravestone_death_path:config.title")
  .toggle("ui.gravestone_death_path:config.drop_gravestone", {defaultValue: config.dropGrave})
  .dropdown("ui.gravestone_death_path:config.path_type", deathPathTypes, {defaultValueIndex: config.pathType})
  .show(player).then(({canceled, formValues}) => {
    if(canceled || formValues == undefined) return

    apiConfig.update(player, formValues)
    apiWarn.notify(player, "ui.warn.gravestone_death_path:config.saved", {type: "actionbar", sound: "warn.ender_addon_pack:levelup"})
  })
}

const deathPathTypes = [
  // "ui.gravestone_death_path:config.path_type.random_flame",
  // "ui.gravestone_death_path:config.path_type.random_flame_reaper",
  "ui.gravestone_death_path:config.path_type.dark_flame",
  "ui.gravestone_death_path:config.path_type.dark_flame_reaper",
  "ui.gravestone_death_path:config.path_type.basic_flame",
  "ui.gravestone_death_path:config.path_type.basic_flame_reaper",
]

export function showConfigAdminPanel(player: Player): void {
  const config = apiConfigAdmin.getAll()
  const skipRespawn = world.gameRules.doImmediateRespawn

  new ModalFormData()
  .title("ui.gravestone_death_path:config.admin.title")
  .toggle("ui.gravestone_death_path:config.admin.skip_respawn_screen", {defaultValue: skipRespawn})
  .toggle("ui.gravestone_death_path:config.admin.allow_teleport", {defaultValue: config.teleport, tooltip: "ui.gravestone_death_path:config.admin.allow_teleport.tip"})
  .toggle("ui.gravestone_death_path:config.admin.need_owner", {defaultValue: config.owner, tooltip: "ui.gravestone_death_path:config.admin.need_owner.tip"})
  .toggle("ui.gravestone_death_path:config.admin.need_key_to_open", {defaultValue: config.needKey, tooltip: "ui.gravestone_death_path:config.admin.need_key_to_open.tip"})
  .toggle("ui.gravestone_death_path:config.admin.disable_path", {defaultValue: config.path, tooltip: "ui.gravestone_death_path:config.admin.disable_path.tip"})
  .slider({translate: "ui.gravestone_death_path:config.path_slice"}, 10, 150, {valueStep: 10, defaultValue: config.slice, tooltip: "ui.gravestone_death_path:config.path_slice.tip"})
  .slider({translate: "ui.gravestone_death_path:config.xp"}, 0, 100, {valueStep: 5, defaultValue: config.xp, tooltip: "ui.gravestone_death_path:config.xp.tip"})
  .show(player).then(({canceled, formValues}) => {
    if(canceled || formValues == undefined) return

    world.gameRules.doImmediateRespawn = (r => typeof r != "boolean" ? false : r)(formValues[0])

    apiConfigAdmin.update(formValues)
    world.sendMessage({translate: "ui.warn.gravestone_death_path:config.admin.saved", with: [player.nameTag]})
    const players = world.getAllPlayers()
    for(let i = 0, len = players.length; i < len; i++){
      apiWarn.playSound(player, "warn.ender_addon_pack:levelup")
    }
  })
}