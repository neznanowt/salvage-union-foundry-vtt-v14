export default class SalvageUnionActor extends Actor {
  _onCreateEmbeddedDocuments(embeddedName, documents, result, options, userId){
    super._onCreateEmbeddedDocuments(embeddedName, documents, result, options, userId);
    this.updateMaximums();
  }

  _onUpdateEmbeddedDocuments(embeddedName, documents, result, options, userId){
    super._onUpdateEmbeddedDocuments(embeddedName, documents, result, options, userId);
    this.updateMaximums();
  }

  _onDeleteEmbeddedDocuments(embeddedName, documents, result, options, userId){
    super._onDeleteEmbeddedDocuments(embeddedName, documents, result, options, userId);
    this.updateMaximums();
  }

  /**
   * Update the Maximum values for this Actor's stats
   */
  async updateMaximums(){
    if(this.type == 'mech'){
      let maxSp = 0, maxEp = 0, maxHeat = 0;

      const chassis = this.items.find(item => { return item.type == 'chassis' });
      if(chassis){
        const chassisData = chassis.data.data;
        const chassisDefaults = CONFIG.SALVAGE.chassisTypes[chassisData.size];

        maxSp = (chassisData.sp === null) ? chassisDefaults.sp : chassisData.sp;
        maxEp = (chassisData.ep === null) ? chassisDefaults.ep : chassisData.ep;
        maxHeat = (chassisData.heat === null) ? chassisDefaults.heat : chassisData.heat;
      }

      this.update({
        data: {
          sp: { max: maxSp },
          'energy-points': { max: maxEp },
          heat: { max: maxHeat }
        }
      });
    }
  }
}
