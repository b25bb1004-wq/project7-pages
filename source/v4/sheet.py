import sys;from PIL import Image
o,c,w,*f=sys.argv[1:];c=int(c);w=int(w);I=[Image.open(x) for x in f];I=[i.resize((w,int(i.height*w/i.width))) for i in I];h=max(i.height for i in I)
S=Image.new('RGB',(c*w+(c-1)*6,((len(I)+c-1)//c)*(h+6)),'#888')
for k,i in enumerate(I):S.paste(i,((k%c)*(w+6),(k//c)*(h+6)))
S.save(o,quality=85)
