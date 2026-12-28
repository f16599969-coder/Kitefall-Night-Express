// Cocos owns scene, layers, scheduling and the Canvas renderer. No parallel RAF loop.
export function stage({advance,draw}) {
 const W=1088,H=612,app=document.getElementById('app');
 cc.game.run({id:'world',debugMode:0,frameRate:60,renderMode:1,modules:['core','actions'],jsList:[],registerSystemEvent:false,showFPS:false},()=>{
  cc.view.enableRetina(false);
  const Paint=cc.Node.extend({
   ctor:function(index){this._super();this.which=index;this.setAnchorPoint(0,0);this.setContentSize(W,H);},
   _createRenderCmd:function() {
    const cmd=new cc.Node.CanvasRenderCmd(this);cmd._needDraw=true;
    cmd.rendering=function(wrapper){
     const ctx=wrapper.getContext(),node=this._node;
     ctx.save();ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
     try{draw(node.which,ctx)} finally{ctx.restore()}
    };
    return cmd;
   }
  });
  const Flight=cc.Layer.extend({
   ctor:function(){
    this._super();
    for(let i=0;i<4;i++){const plane=new Paint(i);plane.setName('Kitefall/'+['Valley','Tiles','Actor','Effects'][i]);this.addChild(plane,i)}
    this.scheduleUpdate();
   },
   update:function(dt){advance(Math.max(0,Math.min(.07,dt)))}
  });
  const scene=new cc.Scene(),flight=new Flight();scene.addChild(flight);
  app.dataset.engine=cc.ENGINE_VERSION;app.dataset.layers=flight.getChildrenCount();
  cc.director.runScene(scene);
 });
}
