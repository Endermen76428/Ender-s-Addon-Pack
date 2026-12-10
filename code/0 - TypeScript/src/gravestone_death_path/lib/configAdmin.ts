import { gravestoneFuncPathTracker } from "../functions/deathPath/tracking"
import { addToGlobalLoop } from "../../1-bacs/globalLoop"
import { world } from "@minecraft/server"

const cacheAdminConfig: ConfigAdmin = {
  teleport: true,
  needKey: true,
  owner: true,
  path: false,
  slice: 75,
  xp: 90
}

export const apiConfigAdmin = new class ApiConfigAdmin {
  load(): void {
    cacheAdminConfig.teleport = (r => typeof r != "boolean" ? cacheAdminConfig.teleport : r)(world.getDynamicProperty("c:teleport"))
    cacheAdminConfig.needKey = (r => typeof r != "boolean" ? cacheAdminConfig.needKey : r)(world.getDynamicProperty("c:needKey"))
    cacheAdminConfig.owner = (r => typeof r != "boolean" ? cacheAdminConfig.owner : r)(world.getDynamicProperty("c:owner"))
    cacheAdminConfig.path = (r => typeof r != "boolean" ? cacheAdminConfig.path : r)(world.getDynamicProperty("c:path"))
    cacheAdminConfig.slice = (r => typeof r != "number" ? cacheAdminConfig.slice : r)(world.getDynamicProperty("c:slice"))
    cacheAdminConfig.xp = (r => typeof r != "number" ? cacheAdminConfig.xp : r)(world.getDynamicProperty("c:xp"))
  }

  get<T extends keyof ConfigAdmin>(config: T): ConfigAdmin[T] {
    return cacheAdminConfig[config]
  }

  getAll(): ConfigAdmin { return cacheAdminConfig }

  update(rawInfo: (string | number | boolean | undefined)[]): void {
    const [ skip, teleportR, ownerR, needKeyR, pathR, sliceR, xpR ] = rawInfo
    const teleport = (r => typeof r == "boolean" ? r : cacheAdminConfig.teleport)(teleportR)
    const owner = (r => typeof r == "boolean" ? r : cacheAdminConfig.owner)(ownerR)
    const needKey = (r => typeof r == "boolean" ? r : cacheAdminConfig.needKey)(needKeyR)
    const path = (r => typeof r == "boolean" ? r : cacheAdminConfig.path)(pathR)
    const slice = (r => typeof r == "number" ? r : cacheAdminConfig.slice)(sliceR)
    const xp = (r => typeof r == "number" ? r : cacheAdminConfig.xp)(xpR)

    if(path == true){
      gravestoneFuncPathTracker.disable()
    } else {
      gravestoneFuncPathTracker.loadPlayers()
      addToGlobalLoop("gravestonePathTracker")
    }

    this.save({
      teleport,
      owner,
      needKey: owner == false ? false : needKey,
      path,
      slice,
      xp
    })
  }

  private save(config: ConfigAdmin): void {
    cacheAdminConfig.teleport = config.teleport
    cacheAdminConfig.owner = config.owner
    cacheAdminConfig.needKey = config.needKey
    cacheAdminConfig.path = config.path
    cacheAdminConfig.slice = config.slice
    cacheAdminConfig.xp = config.xp
    world.setDynamicProperty("c:teleport", config.teleport)
    world.setDynamicProperty("c:owner", config.owner)
    world.setDynamicProperty("c:needKey", config.needKey)
    world.setDynamicProperty("c:path", config.path)
    world.setDynamicProperty("c:slice", config.slice)
    world.setDynamicProperty("c:xp", config.xp)
  }
}

interface ConfigAdmin {
  teleport: boolean
  needKey: boolean
  owner: boolean
  path: boolean
  slice: number
  xp: number
}