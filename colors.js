// Names from Mercury's 2021 chart; RGB sampled from the published chart image.
// Screen approximations, not manufacturer-supplied digital color formulas.
const mercuryColors = [
 ['White','#fcfdff'],['Decorators White','#eaebe5'],['China White','#e3e3d7'],['Atrium White','#f1ede4'],['Linen White','#f2e7d3'],['Almond','#eadec8'],
 ['Navajo White','#ece6d0'],['Off White','#e5dfcf'],['Bone White','#e7dfca'],['Cameo White','#f5e6cf'],['Antique White','#dcd0b8'],['Desert Sand','#e0cbae'],
 ['Chiffon Yellow','#f1dd9e'],['Buttercup Yellow','#f6d88f'],['Caribbean Sky','#cce1e4'],['Mandarin Blue','#87c6d7'],['Wheat Cream','#edd7b0'],['Champagne','#d2bfa1'],
 ['Petal Pink','#f4e1da'],['Minty','#e3ebd4'],['Peach Kiss','#eed5b7'],['Brushed Silver','#c4c4bc'],['Aqua','#5dbfa6'],['Lilac','#c3b7cf']
].map(([name,hex],i)=>({id:'d'+i,name,hex,collection:'Designer'})).concat([
 ['Suede Beige','#bfae9c'],['Navajo White','#efe8d5'],['Miami Gray / Cape Gray','#909495'],['Dover Gray','#bbbcb7'],['Hunter Green','#3a564a'],['Ivory / Sunset Yellow','#dbbb8a'],
 ['Sandstone','#b29c84'],['English Brown / Shed Brown','#644e43'],['Limestone','#a39d8f'],['Brick Red / Barn Red','#6e413e'],['Black','#231f20'],['White','#fcfdff']
].map(([name,hex],i)=>({id:'h'+i,name,hex,collection:'House paint'})),[
 ['Platinum Gray','#a1a294'],['Light Gray','#999ea1'],['Slate Gray','#696e72'],['Battleship Gray','#4a4d54'],['Tile Red','#762009'],['Brick Red','#5e1912'],
 ['Mahogany Maroon','#4b1e1b'],['Oak','#7a472a'],['Chestnut','#5f3b2b'],['Bronzetone','#41372d'],['Mahogany','#3c2015'],['Seal Brown','#3b271c'],
 ['Permanent Green','#094430'],['Tile Green','#205426'],['Mack Green','#102e26'],['Patio White','#efe4c8'],['Ivory','#edc490'],['Colonial Blue','#13273f']
].map(([name,hex],i)=>({id:'i'+i,name,hex,collection:'Industrial'})));
const stockColors = [
 {id:'stock-white',name:'White',hex:'#fcfdff'},
 {id:'stock-black',name:'Black',hex:'#231f20'},
 {id:'stock-aluminum',name:'Aluminum',hex:'#92999c'}
];
const colorById = id => [...mercuryColors,...stockColors].find(c=>c.id===id);
const colorLabel = id => colorById(id)?.name || id;
function availableColors(p){
 if(p.colors) return p.colors.map(name=>stockColors.find(c=>c.name===name).id);
 if(p.type==='Primer') return ['stock-white'];
 if(p.id===5700) return mercuryColors.filter(c=>c.collection==='House paint').map(c=>c.id);
 if(p.id===6200) return ['i1','i2','i3','i5','i8','i13','stock-white','stock-black'];
 if(p.id===2150) return mercuryColors.filter(c=>c.collection==='Industrial').map(c=>c.id);
 if(p.id===9500) return mercuryColors.filter(c=>c.collection!=='Industrial').map(c=>c.id);
 if(p.id===7100) return mercuryColors.filter(c=>c.collection!=='House paint').map(c=>c.id);
 return mercuryColors.filter(c=>c.collection==='Designer').map(c=>c.id);
}
