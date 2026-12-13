from pathlib import Path
p=Path('src/systems/AdvertisingSystem.js'); s=p.read_text()
q=Path('src/systems/SaveSystem.js'); t=q.read_text()
old='const name = this.activeCampaign.name;'
assert old in s or 'const completedCampaign = this.activeCampaign;' in s
if old in s:
 s=s.replace(old,'const completedCampaign = this.activeCampaign;\n        const name = completedCampaign.name;',1)
 anchor='`${name} campaign completed.`\n        );\n\n        this.ui.refresh();'
 assert anchor in s
 s=s.replace(anchor,'`${name} campaign completed.`\n        );\n\n        this.ui.refresh();\n        this.ui.showCampaignCompleted(completedCampaign);',1)
u=Path('src/ui/AdvertisingUI.js'); a=u.read_text()
if 'showCampaignCompleted(campaign)' not in a:
 a="import { showCampaignCompleted } from './CampaignCompleted.js';\n"+a
 a=a.replace('    formatTime(seconds) {','    showCampaignCompleted(campaign) {\n        this.close();\n        showCampaignCompleted(this.scene, campaign);\n    }\n\n    formatTime(seconds) {',1)
assert 'showCampaignCompleted(campaign)' in a
# Offline expiry: defer until scene creation is complete.
anchor='.statistics.campaignsCompleted++;'
if 'showCampaignCompleted(campaign)' not in t:
 assert anchor in t, 'Offline expiry branch not found'
 t=t.replace(anchor,anchor+'\n                            s.time.delayedCall(300, () => {\n                                s.advertisingSystem.ui.showCampaignCompleted(campaign);\n                            });',1)
p.write_text(s); q.write_text(t); u.write_text(a)
print('Campaign completion hooks installed.')
