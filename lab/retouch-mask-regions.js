// Client-only guard against accidentally editing two distant anatomical areas
// in a single paid generation. The mask pixels are not sent anywhere.
// Uses a bounded 128x128 occupancy grid to identify meaningful, separate marks.
// Nearby brush dabs in one hand/foot are intentionally allowed.
export function hasDistantMaskRegions(imageData){
  const {data,width,height}=imageData||{};
  if(!data||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1
    ||data.length<width*height*4)return false;
  const columns=Math.min(128,width),rows=Math.min(128,height);
  const cells=new Uint8Array(columns*rows);
  for(let y=0;y<height;y++){
    const gy=Math.floor(y*rows/height),start=y*width*4,cellRow=gy*columns;
    for(let x=0;x<width;x++)if(data[start+x*4+3]>64)
      cells[cellRow+Math.floor(x*columns/width)]=1;
  }
  const queue=new Int32Array(cells.length),components=[];
  for(let start=0;start<cells.length;start++){
    if(cells[start]!==1)continue;
    cells[start]=2;let first=0,last=1,count=0,sumX=0,sumY=0;
    queue[0]=start;
    while(first<last){
      const k=queue[first++],x=k%columns,y=(k/columns)|0;
      count++;sumX+=x+.5;sumY+=y+.5;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        const xx=x+dx,yy=y+dy;
        if(xx<0||yy<0||xx>=columns||yy>=rows)continue;
        const next=yy*columns+xx;
        if(cells[next]===1){cells[next]=2;queue[last++]=next;}
      }
    }
    // Tiny isolated paint specks are not a second meaningful edit area.
    if(count>=3)components.push({x:sumX/count/columns,y:sumY/count/rows});
  }
  for(let i=0;i<components.length;i++)for(let j=i+1;j<components.length;j++)
    if(Math.hypot(components[i].x-components[j].x,components[i].y-components[j].y)>=.28)
      return true;
  return false;
}
