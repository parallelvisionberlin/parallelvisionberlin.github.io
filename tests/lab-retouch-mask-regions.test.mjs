import test from 'node:test';
import assert from 'node:assert/strict';
import {hasDistantMaskRegions} from '../lab/retouch-mask-regions.js';

// Real ImageData shape without any browser or paid inference.
function mask(width,height,rectangles=[]){
  const data=new Uint8ClampedArray(width*height*4);
  for(const [left,top,w,h] of rectangles)
    for(let y=Math.max(0,top);y<Math.min(height,top+h);y++)
      for(let x=Math.max(0,left);x<Math.min(width,left+w);x++)
        data[(y*width+x)*4+3]=255;
  return {data,width,height};
}
test('Blocked: two substantial distant anatomy brush areas, such as shoulder and foot',()=>{
  const image=mask(2048,1152,[[1250,150,110,85],[1700,860,130,80]]);
  assert.equal(hasDistantMaskRegions(image),true);
});
test('Allowed: single anatomical selection, nearby disconnected brush details and blank masks',()=>{
  assert.equal(hasDistantMaskRegions(mask(2048,1152,[[1300,830,140,100]])),false);
  assert.equal(hasDistantMaskRegions(mask(2048,1152,[[1300,830,65,65],[1400,875,65,65]])),false);
  assert.equal(hasDistantMaskRegions(mask(2048,1152)),false);
});
test('Allowed: one distant dust pixel is not treated like a second substantial mask',()=>{
  assert.equal(hasDistantMaskRegions(mask(1024,768,[[150,200,95,100],[800,690,1,1]])),false);
});
test('Fixed: erasing the unrelated selection allows the target area',()=>{
  const first=mask(1024,768,[[110,70,70,75],[820,610,55,60]]);
  assert.equal(hasDistantMaskRegions(first),true);
  const second=mask(1024,768,[[820,610,55,60]]);
  assert.equal(hasDistantMaskRegions(second),false);
});
test('Invalid image data never becomes a remote request or a blocked job',()=>{
  assert.equal(hasDistantMaskRegions(null),false);
  assert.equal(hasDistantMaskRegions({width:1024,height:768,data:new Uint8ClampedArray(3)}),false);
});
