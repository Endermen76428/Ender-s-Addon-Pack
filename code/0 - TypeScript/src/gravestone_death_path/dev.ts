import { BlockComponentTypes, Player, SignSide, world } from "@minecraft/server"

world.afterEvents.itemUse.subscribe(({itemStack: item, source: entity}) => {
  const player = entity as Player
  if(!player.hasTag("dev")) return

  if(item.typeId == "minecraft:netherite_shovel"){
  }
  if(item.typeId == "minecraft:stick"){
    // const name = player.nameTag
    // const name = "Mano White"
    // const letters = name.length > 16 ? name.slice(0, 16).split(" ", 1)[0]?.split("") : name.split("")
    // if(letters == undefined || letters.length < 1) return

    // for(let i = 0, len = Math.floor(letters.length / 4) +1; i < len; i++){
    //   let num = 0
    //   for(let i2 = 0; i2 < 4; i2++){
    //     const letter = letters[i2 + i *4]
    //     if(letter == undefined) continue

    //     num += ((letter.codePointAt(0) ?? 32) -32) * Math.pow(100, i2)
    //   }
    //   console.warn("conjunto:", i, ">", num)
    // }

    // player.getDynamicPropertyIds().filter(value => value.startsWith("p:")).forEach(value => player.setDynamicProperty(value, undefined)); world.sendMessage(`Clear Dynamics`)
    // player.setDynamicProperty("count", undefined)
  }

  if(item.typeId == "minecraft:spyglass"){
    console.warn(JSON.stringify(player.getDynamicPropertyIds().filter(value => value.startsWith("p:") && !value.endsWith(".5")).sort((a, b) => Number(a.replace("p:", "")) - Number(b.replace("p:", "")))))
    console.warn(player.getDynamicPropertyTotalByteCount())
  }
})