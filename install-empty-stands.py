from pathlib import Path
p=Path('src/visuals/OriginalShelfRenderer.js')
s=p.read_text()
marker='export function preloadOriginalShelves(scene) {'
old='const spriteName = produce ? `${produce}-${rotation}` : directional ? variant : data.originalSprite;'
assert marker in s and old in s, 'Renderer version not recognized; no changes made.'
assert 'const emptyStandNames' not in s, 'Already installed.'
s=s.replace(marker, 'const emptyStandNames = new Set('+repr(names)+');\n\n'+marker+'\n    for (const name of emptyStandNames) {\n        for (let r = 0; r < 4; r++) {\n            const variant = `${name}-empty-${r}`;\n            scene.load.image(textureKey(variant), textureURL(variant));\n        }\n    }\n' ,1)
s=s.replace(old, 'const emptyVariant = `${data.originalSprite}-empty-${rotation}`;\n    const empty = !produce && (item.stock ?? 0) <= 0 &&\n        emptyStandNames.has(data.originalSprite) &&\n        item.scene.textures.exists(textureKey(emptyVariant));\n    const spriteName = produce ? `${produce}-${rotation}` : empty ? emptyVariant : directional ? variant : data.originalSprite;',1)
s=s.replace('!produce && !directional && item.rotation % 2 !== 0','!produce && !empty && !directional && item.rotation % 2 !== 0',1)
p.write_text(s)
print('Empty stands installed.')
