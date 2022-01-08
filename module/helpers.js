/**
 * Format the roll range for a rollable table result
 * @param {Map} range The range of a rollable table result
 */
export function formatRollRange(range){
  if(range[0] == range[1]){
    return range[0];
  }
  else{
    return `$(range[0])&ndash;$(range[1])`;
  }
}