clear @s

# Hotbar (slots 0-8, filled in order)
# Slot 0 - Vector45
give @s tacz:modern_kinetic_gun{AttachmentEXTENDED_MAG:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:light_extended_mag_3"}},AttachmentSCOPE:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:sight_coyote"}},GunCurrentAmmoCount:50,GunFireMode:"AUTO",GunId:"tacz:vector45",HasBulletInBarrel:1b} 1
# Slot 1 - SCAR-L
give @s tacz:modern_kinetic_gun{AttachmentEXTENDED_MAG:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:extended_mag_3"}},AttachmentSCOPE:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:scope_vudu"}},GunCurrentAmmoCount:70,GunFireMode:"AUTO",GunId:"tacz:scar_l",HasBulletInBarrel:1b} 1
# Slot 2 - M700
give @s tacz:modern_kinetic_gun{AttachmentEXTENDED_MAG:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:sniper_extended_mag_3"}},AttachmentSCOPE:{Count:1b,id:"tacz:attachment",tag:{AttachmentId:"tacz:scope_standard_8x"}},GunCurrentAmmoCount:10,GunFireMode:"SEMI",GunId:"tacz:m700",HasBulletInBarrel:1b} 1
# Slot 3 - Cobblestone
give @s minecraft:cobblestone 64
# Slot 4 - Oak Planks
give @s minecraft:oak_planks 64
# Slot 5 - Golden Apples
give @s minecraft:golden_apple 8
# Slot 6 - Diamond Axe
give @s minecraft:diamond_axe{Damage:0,Enchantments:[{id:"minecraft:efficiency",lvl:3s}],RepairCost:1} 1
# Slot 7 - Diamond Pickaxe
give @s minecraft:diamond_pickaxe{Damage:0,Enchantments:[{id:"minecraft:efficiency",lvl:3s}],RepairCost:1} 1
# Slot 8 - Steak
give @s minecraft:cooked_beef 16

# Inventory (overflow fills from slot 9 onward)
give @s minecraft:cobblestone 64
give @s minecraft:oak_planks 64
give @s minecraft:water_bucket 1
give @s tacz:ammo_box{AllTypeCreative:1b} 1
give @s minecraft:shield{Damage:0} 1

# Armour
item replace entity @s armor.head with minecraft:diamond_helmet{Enchantments:[{id:"minecraft:protection",lvl:1s}]}
item replace entity @s armor.chest with minecraft:diamond_chestplate{Enchantments:[{id:"minecraft:protection",lvl:1s}]}
item replace entity @s armor.legs with minecraft:diamond_leggings{Enchantments:[{id:"minecraft:protection",lvl:1s}]}
item replace entity @s armor.feet with minecraft:diamond_boots{Enchantments:[{id:"minecraft:protection",lvl:1s}]}
