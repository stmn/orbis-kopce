// Kopce: the smallest useful mod. It shows the three things most mods
// need: a key, a look at the ground, and something that stays on a planet.
export default function(orbis){
  const {Mesh,Mat}=orbis,{mul,unit}=orbis.math;
  let cairns=[],standing=null;
  // All cairns of a planet are one mesh. Every stone repeats from the
  // planet and the number of its cairn, so a return visit finds the same.
  function build(){
    if(standing)orbis.remove(standing);
    standing=null;
    if(!cairns.length)return;
    const mesh=new Mesh(),solids=[];
    for(const [x,y,z,number] of cairns){
      const up=unit([x,y,z]),foot=orbis.place(up),r=orbis.random('cairn'+number);
      let height=0;
      mesh.frame(foot,up,r(0,6.28));
      for(let i=0,stones=r.int(3,5);i<stones;i++){
        const wide=.36*(1-.17*i)*r(.85,1.15),flat=wide*r(.42,.6);
        // No two stones are alike: each leans a little and has its own outline.
        const lean=unit([r(-.14,.14),1,r(-.14,.14)]),a=r(0,6.28),b=r(0,6.28);
        mesh.oval([r(-.04,.04),height+flat,r(-.04,.04)],[wide,flat,wide*r(.75,1)],mul(orbis.world.rock,r(.8,1.1)),Mat.rock,13,lean,
          angle=>1+.11*Math.sin(2*angle+a)+.06*Math.sin(5*angle+b));
        height+=flat*1.7
      }
      mesh.finishObject();
      solids.push([foot,.3,height])
    }
    standing=orbis.add(mesh,solids)
  }
  orbis.on('world',world=>{
    cairns=orbis.store.get(world.code,[]);standing=null;build()
  });
  orbis.on('arrive',()=>orbis.ui.say(orbis.tr('G - ułóż kopiec tam, gdzie patrzysz','G - build a cairn where you look'),6));
  orbis.on('key',code=>{
    if(code!=='KeyG'||orbis.player.orbit)return;
    const view=orbis.camera(),hit=orbis.ray(view.eye,view.forward,14);
    if(!hit||hit.water)orbis.ui.say(orbis.tr('Spójrz na ziemię w pobliżu.','Look at the ground nearby.'),3);
    else{
      cairns.push([...unit(hit.point).map(value=>+value.toFixed(6)),cairns.length+1]);
      orbis.store.set(orbis.world.code,cairns);build();
      orbis.ui.say(orbis.tr('Kopców na tej planecie: ','Cairns on this planet: ')+cairns.length,3)
    }
    return true
  })
}
