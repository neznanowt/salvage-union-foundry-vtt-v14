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

  async updateMaximums(){
    if(this.type == "mech"){
      let maxSp = 0, maxEp = 0, maxHeat = 0;

      const chassis = this.items.contents.filter(item => { return item.type == "chassis" })[0];
      if(chassis){
        const chassisData = chassis.data.data;
        const chassisDefaults = CONFIG.salvage.chassisTypes[chassisData.size];

        maxSp = (chassisData.sp || chassisDefaults.sp);
        maxEp = (chassisData.ep || chassisDefaults.ep);
        maxHeat = (chassisData.heat || chassisDefaults.heat);
      }

      this.update({
        data: {
          sp: { value: maxSp, max: maxSp },
          "energy-points": { value: maxEp, max: maxEp },
          heat: { value: 0, max: maxHeat }
        }
      });
    }
  }
}
