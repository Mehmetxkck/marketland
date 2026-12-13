from pathlib import Path
import json
catalog=Path('src/data/OriginalShelfCatalog.js')
renderer=Path('src/visuals/OriginalShelfRenderer.js')
c=catalog.read_text(); s=renderer.read_text()
entries=[['stationery', 'Stationery', 'stationery', '📚', 2], ['seafood', 'Seafood', 'seafood', '🐟', 3], ['bottle-display', 'Bottle', 'bottle-display', '🍾', 1], ['strawberry', 'Strawberry', 'strawberry', '🍓', 9], ['espresso', 'Espresso Machine', 'espresso', '☕', 10], ['golf', 'Golf Equipment', 'golf', '⛳', 11], ['jar-display', 'Jar', 'jar-display', '🥫', 1], ['mixer', 'Mixer', 'mixer', '🍴', 13], ['bedding', 'Bedding', 'bedding', '🛏️', 22], ['poster-record', 'Poster & Record', 'poster-record', '💿', 5], ['board-game', 'Board Game', 'board-game', '🎲', 6], ['care-cart', 'Personal Care', 'care-cart', '💄', 7], ['swimwear', 'Swimwear', 'swimwear', '👙', 8]]
marker='].map(([id, name, sprite, icon, level]) => ({'
if marker not in c: raise SystemExit('Catalog structure not found')
if "'stationery'" not in c and '"stationery"' not in c:
 c=c.replace(marker, ',\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in entries)+'\n'+marker,1)
old='const spriteName = produce ? `${produce}-${rotation}` : data.originalSprite;'
new='const variant = `${data.originalSprite}-${rotation}`;\n    const directional = item.scene.textures.exists(textureKey(variant));\n    const spriteName = produce ? `${produce}-${rotation}` : directional ? variant : data.originalSprite;'
if old not in s: raise SystemExit('Renderer structure not found; no code changed')
s=s.replace(old,new,1).replace('!produce && item.rotation % 2 !== 0','!produce && !directional && item.rotation % 2 !== 0',1)
needle='for (const category of OriginalShelfCatalog) {'
if needle not in s: raise SystemExit('Preload structure not found')
s=s.replace(needle,needle+'\n        if ('+json.dumps([e[0] for e in entries])+'.includes(category.sprite)) {\n            for (let r=0;r<4;r++) {\n                const name = `${category.sprite}-${r}`;\n                scene.load.image(textureKey(name), textureURL(name));\n            }\n        }',1)
catalog.write_text(c); renderer.write_text(s)
print('13 directional displays registered.')
