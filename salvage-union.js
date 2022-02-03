import { SALVAGE } from './module/config.js';
import SalvageUnionActor from './module/SalvageUnionActor.js';
import SalvageUnionItem from './module/SalvageUnionItem.js';
import SalvageUnionItemSheet from './module/sheets/SalvageUnionItemSheet.js';
import SalvageUnionChassisItemSheet from './module/sheets/SalvageUnionChassisItemSheet.js';
import SalvageUnionActorSheet from './module/sheets/SalvageUnionActorSheet.js';
import SalvageUnionNPCActorSheet from './module/sheets/SalvageUnionNPCActorSheet.js';
import preloadHandlebarsTemplates from './module/preload.js';

Hooks.once('init', function(){
  console.log('salvage-union | Initialising Salvage Union (Unofficial) system...');

  CONFIG.SALVAGE = SALVAGE;
  CONFIG.Item.documentClass = SalvageUnionItem;
  CONFIG.Actor.documentClass = SalvageUnionActor;

  // Item sheets
  Items.registerSheet('salvage-union', SalvageUnionItemSheet, { makeDefault: true });
  Items.registerSheet('salvage-union', SalvageUnionChassisItemSheet, {
    makeDefault: true,
    types: ['chassis']
  })
  Items.unregisterSheet('core', ItemSheet);

  // Actor sheets
  Actors.registerSheet('salvage-union', SalvageUnionActorSheet, {
    makeDefault: true,
    types: ['pilot', 'mech']
  });
  Actors.registerSheet('salvage-union', SalvageUnionNPCActorSheet, {
    makeDefault: true,
    types: ['npc', 'npc-mech']
  });
  Actors.unregisterSheet('core', ActorSheet);

  // Preload templates
  preloadHandlebarsTemplates();

  // Handlebar helpers
  Handlebars.registerHelper('range', function(range) {
    if(range[0] == range[1]) return range[0];
    return ''+range[0]+'&ndash;'+range[1];
  });

  Handlebars.registerHelper('tr_path', function(path, key){
    return path+'.'+key;
  });

  Handlebars.registerHelper('addInlineCosts', function(description){
    const cost_regex = /{cost=(\d+[EA]P)}/g; // e.g. {cost=3EP}
    if(description) return description.replace(cost_regex, '<span class="item-cost">$1</span>');
    return null;
  });

  Handlebars.registerHelper('statusClass', status => {
    return CONFIG.SALVAGE.statusClasses[status];
  });

  Handlebars.registerHelper('statusLabel', status => {
    return CONFIG.SALVAGE.statusLabels[status];
  });

  // TinyMCE styling
  CONFIG.TinyMCE.toolbar = 'styleselect bullist numlist hr link removeformat code save';
  CONFIG.TinyMCE.content_css = 'systems/salvage-union/styles/tinymce.css';
});

Hooks.on('renderSettings', (_app, html) => {
  const url = 'https://gitlab.com/pacosgrove1/salvage-union-foundry-vtt-unofficial/-/wikis/home';
  const label = game.i18n.localize('salvage-union.common.documentation')

  let helpButton = $(`<button id="salvage-union-help-btn" data-action="salvage-union-help"><i class="fas fa-question-circle"></i> ${label}</button>`);
  html.find('button[data-action="controls"]').after(helpButton);

  helpButton.on('click', ev => {
    ev.preventDefault();
    window.open(url, 'salvage-union-help', 'width=1032,height=720');
  });

});

Hooks.once('diceSoNiceReady', (dice3d) => {
  dice3d.addSystem(
    {
      id: 'salvage-union',
      name: 'Salvage Union'
    },
    'preferred'
  );

  dice3d.addColorset({
    name: 'salvage-orange',
    description: 'Corpo Orange',
    category: 'Salvage Union',
    foreground: '#FFFFFF',
    background: '#ea2610',
    edge: '#ea2610',
    outline: '#000000',
    visibility: 'visible',
    font: 'Roboto Regular',
    fontScale: 0.4,
    material: 'metal',
    texture: 'metal'
  }, 'default');

  dice3d.addColorset({
    name: 'salvage-blue',
    description: 'Salvager Blue',
    category: 'Salvage Union',
    foreground: '#FFFFFF',
    background: '#3FC3FC',
    edge: '#3FC3FC',
    outline: '#000000',
    visibility: 'visible',
    font: 'Roboto Regular',
    fontScale: '0.5',
    material: 'metal',
    texture: 'metal'
  }, 'default');

  dice3d.addDicePreset({
    type: 'd20',
    labels: [
      '1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19',
      'systems/salvage-union/images/d20.png'
    ],
    bumpMaps: [,,,,,,,,,,,,,,,,,,,
      'systems/salvage-union/images/d20-b.png'
    ],
    system: 'salvage-union'
  });
  
});
