using UnityEngine;

public partial class Journey
{
    readonly Vector3 steps=P(-3,15), pen=P(-4,4), bench=P(6,18), rackAt=P(-5,30), teaAt=P(5,30);
    Transform king,glow,friend,animals,youth,rack,tea,merchant,crowd;
    Vector3 castOrigin;
    Transform tray;
    bool thrown,black;
    float tossTime,tilt,garden,look,spin,lastWipe;
    int fragment,pieces,cleaned;
    Texture2D dust;
    Color32[] mask;
    const int MaskW=128, MaskH=72;
    Vector2 previous;
    void Street(bool port)
    {
        Floor(port?0xe4c999:0xe2a35b,17,-6,42);
        for (int i=0;i<6;i++) for (int s=-1;s<=1;s+=2)
        {
            float x=13*s,z=2+i*6,h=4+(i+s+1)%3;
            Box(world,P(x,z,h/2),6,h,5.8f,port?Ivory:0xc67948,true);
            Box(world,P(x,z,h),6.35f,.45f,6.1f,port?0xb95536:0x964935);
            Box(world,P(x-s*3.05f,z,1.2f),.1f,2.4f,1.4f,0x30616c);
            Box(world,P(x-s*3.7f,z,3),2,.13f,3.6f,(i+s)%2==0?0xb54a42:0x358077);
        }
        for (int i=0;i<4;i++) Tree(i%2==0?-8:8,5+8*i,true);
    }
    void Stall(Vector3 at,int color)
    {
        Box(world,at+Vector3.up*.5f,2,1,1,Wood,true);
        Box(world,at+Vector3.up*2.65f,2.7f,.16f,2,color);
        for (int i=-1;i<=1;i+=2) Stick(world,at+P(i,.35f,1.3f),.075f,2.6f,Wood);
        Person(world,at+Vector3.forward,color);
    }
    void Tarifa()
    {
        Street(true);
        friend=Person(world,pen+Vector3.left*1.5f,0x41627d);
        animals=Group("Flock",world,pen+Vector3.forward);
        for(int i=0;i<6;i++) Wool(animals,P(i%3*1.2f-1.2f,i/3*1.5f));
        Box(world,pen+Vector3.up*.52f,4,1,.19f,Wood,true);
        Stall(P(4,9),0x4f8392); Box(world,P(4,9,1.11f),.73f,.22f,.47f,0x694244);
        Stall(P(-4,11),0xe6aa50);
        Box(world,P(-6,18,1.5f),5,3,.35f,0x6d2433,true);
        Person(world,P(-6,16),0x9c3841);
        for (int i=0;i<12;i++) Stick(world,P(-7.5f+i*.27f,17.6f,1.5f),.075f,3,Gold);
        Box(world,bench+Vector3.up*.32f,3,.6f,.75f,Wood,true);
        king=Person(world,bench+Vector3.right*2,0x867865);
        glow=Ball(king,P(0,.32f,1),.49f,.44f,.1f,Gold);
        Box(world,P(0,60,-.3f),110,.3f,47,Sea);
        Box(world,P(0,37,.09f),3,.14f,9,Wood,true);
        Box(world,P(2,36,.6f),1,1,1,Wood,true);
        Stick(world,P(0,40,3),.12f,6,Wood); Box(world,P(1.3f,40,4),2.5f,3,.1f,Ivory);
    }
    void Tangier()
    {
        Street(false);
        Stall(P(-3,4),0x2c6e62); Stall(P(4,12),0xae3426);
        youth=Person(world,P(-1,4),0x253d5b);
        Box(world,P(4,12,1.21f),1.7f,.09f,.22f,Gold);
        for(int i=0;i<3;i++) Box(world,steps+P(0,i*.5f,.1f*(i+1)),3,.2f*(i+1),.5f,Ivory,true);
        Stall(P(5,18),0x9e5447);
        for (int i=0;i<10;i++) Box(world,P(0,20+i*.73f,.08f*(i+1)),19,.16f*(i+1),.74f,0xdfb78c,true);
        Box(world,P(0,34.5f,.8f),19,1.6f,15,0xdfb78c);
        Box(world,P(0,39,3.5f),14,4,.6f,Ivory,true);
        Box(world,P(0,35,6),15,.25f,8,0xb25c39,true);
        merchant=Person(world,P(3,35,1.6f),0x3e7482);
        Box(world,P(-3,35,2.05f),3,.9f,1.2f,Wood,true);
        for (int i=0;i<6;i++) Stick(world,P(-4+i*.39f,35,2.7f),.24f,.45f,0x9bd8e3);
        rack=Group("Display",world,rackAt+Vector3.up*1.6f);
        tea=Group("Tea",world,teaAt+Vector3.up*1.6f);
        Box(rack,P(0,0,.72f),2,.16f,1,Wood); Box(rack,P(0,0,.35f),.5f,.7f,.6f,Wood);
        for (int i=0;i<4;i++) Stick(rack,P(-.7f+i*.49f,0,1.1f),.29f,.6f,Sea);
        Stick(tea,P(0,0,.5f),1.8f,1,Wood); Stick(tea,P(0,0,1.5f),.08f,3,Wood);
        Stick(tea,P(0,0,3),3,.14f,Leaf); Ball(tea,P(-.5f,0,1.24f),.52f,.48f,.54f,Ivory);
        crowd=Group("Buyers",world,P(0,0,1.6f));
        for (int i=0;i<6;i++) Person(crowd,P(-6+i*2,32),i%2==0?Leaf:0xab463b);
    }
    void TownBeats()
    {
        if (story.Region==2)
        {
            animals.gameObject.SetActive(beat<=Beat.Farewell);
            king.position=beat>=Beat.Stones?P(3,36):bench+Vector3.right*2;
            king.gameObject.SetActive(beat>=Beat.Bench);
            if (beat==Beat.Pen) Line(pen,"合上羊圈门栓","朋友会替我看好它们。先去市集换本书。",2.8f);
            if (beat==Beat.Exchange) Line(P(4,9),"用旧书换新书","这本更厚，够读到明年了。小巷尽头有人能解梦。",3);
            if (beat==Beat.Oracle) Target(P(-6,16),"穿过珠帘 · 讲述梦境",delegate { fragment=0; SetMode(Mode.Dream); });
            if (beat==Beat.Bench) Target(bench,"坐下阅读",delegate {
                Cut("老人用树枝写下了我父母的名字、神学院，还有布商的女儿……",4,bench,delegate {
                    Cut("我是撒冷王。明天带来十分之一的羊。现在，试着端稳这两滴油。",4,king.position+Vector3.up,delegate {
                        tilt=garden=look=0; SetMode(Mode.Oil);
                    });
                });
            });
            if (beat==Beat.Farewell) Line(pen,"交出牧羊杖与羊群","六只羊交给老人，其余托付给朋友。再吹一次口哨，会怎样呢？",4);
            if (beat==Beat.Stones) Target(P(2,36),"接过乌陵与土明",delegate { BeginCast(); });
            if (beat==Beat.Boat) Line(P(0,39),"登上渡船","海峡的那一边，就是非洲。",3);
            if (!story.bakery) Target(P(-4,11),"听听面包师的故事",delegate { story.bakery=true; Say("我也想去非洲。可攒够了钱，我买了这间面包房。",5); Refresh(); Save(); },true);
            if (!story.window) Target(P(9,13),"凝视布商的橱窗",delegate { story.window=true; Say("也许剪完羊毛，我就该向她求婚。",4); Refresh(); Save(); },true);
            return;
        }
        youth.gameObject.SetActive(beat<=Beat.Sword);
        rack.gameObject.SetActive(beat>=Beat.Bottle); tea.gameObject.SetActive(beat>=Beat.Lamp);
        for(int i=0;i<6;i++) crowd.GetChild(i).gameObject.SetActive(i<(beat<Beat.Rack?0:beat<Beat.Lamp?2:6));
        if (beat==Beat.Purse) Line(P(-1,4),"把钱袋交给会说西班牙语的青年","青年：买骆驼的事交给我。跟紧了，市集里人多。",3);
        if (beat==Beat.Sword) Line(P(4,12),"欣赏镶宝石的剑","这把剑真漂亮……等等，我的钱！",3);
        if (beat==Beat.Steps) Target(steps,"坐在夜色中的石阶",delegate { Say("只剩书、外套，还有袋中的两块石头。按 Q。",4); });
        if (beat==Beat.Candy) Line(P(5,18),"帮糖果摊主搭棚","他指了指坡顶。水晶店的门口挂着一块招工牌。",3);
        if (beat==Beat.Shop) Line(P(0,31,1.6f),"推开水晶店的门","让我擦净这些杯子，换一顿饭，可以吗？",3);
        if (beat==Beat.Cups || beat==Beat.Bottle || beat==Beat.Lamp)
            Target(P(-3,35,1.6f),beat==Beat.Cups?"擦净水杯":beat==Beat.Bottle?"擦拭雕花瓶":"擦亮水晶灯",BeginClean);
        if (beat==Beat.Rack || beat==Beat.Tea)
            Target((beat==Beat.Rack?rackAt:teaAt)+Vector3.up*1.6f,beat==Beat.Rack?"搭建室外展示架":"摆出薄荷茶摊",delegate { pieces=0; SetMode(Mode.Build); });
        if (beat==Beat.Map)
        {
            Target(P(3,35,1.6f),"拿起沙漠地图",delegate { SceneLine("老板倒了最后一杯茶。你不会回去买羊，就像我不会去麦加。去吧。",merchant.position+Vector3.up,5); });
            Target(P(-3,35,1.6f),"看看回乡船票",delegate { Say("十一个月，已经够买一百二十只羊了。可我的梦还在沙漠那边。",5); },true);
        }
        if (beat==Beat.Caravan) Line(P(0,17),"加入城外的商队","告别丹吉尔，向东出发。",3);
        if (beat>=Beat.Shop && !story.portrait) Target(P(3,38,1.6f),"看向麦加的画像",delegate {
            story.portrait=true; Say("老板：去麦加的钱我早就有了。我怕梦想实现后，再也没有盼头。",5); Refresh(); Save();
        },true);
        Target(P(-3,4),"听当地人说话",delegate { Say(Translate("爬上石阶就能喝到薄荷茶")); },true);
    }
    string Translate(string text)
    {
        char[] chars=text.ToCharArray();
        for(int i=0;i<chars.Length;i++) if (i*37%100>=story.Language) chars[i]="◇△○□"[i%4];
        return new string(chars);
    }
    void TownTick()
    {
        if (story.Region==2) glow.gameObject.SetActive(omen>.45f || (beat==Beat.Bench && mode==Mode.Cut));
        else
        {
            if (beat==Beat.Sword) youth.position=Vector3.MoveTowards(youth.position,P(2,12),dt*2.3f);
            for (int i=0;i<crowd.childCount;i++) crowd.GetChild(i).localPosition=P(-6+i*2,32+Mathf.Sin(clock+i)*1.4f);
        }
    }
    void BeginCast()
    {
        if (beat==Beat.Stones && Range(P(2,36))>2) { Say("先到码头木箱旁找老人。"); return; }
        SetMode(Mode.Cast); thrown=false;
        castOrigin=pos+Quaternion.Euler(0,yaw,0)*Vector3.forward*1.7f+Vector3.up*1.15f;
        tray=Group("Urim & Thummim",world,castOrigin);
        Box(tray,P(0,0,-.08f),2,.14f,1.65f,Wood,true);
        for (int s=-1;s<=1;s+=2)
        {
            Box(tray,P(.99f*s,0,.11f),.04f,.23f,1.65f,Wood,true);
            Box(tray,P(0,.81f*s,.11f),2,.23f,.04f,Wood,true);
        }
    }
    void CastTick()
    {
        if (!thrown)
        {
            if (Input.GetMouseButton(0)) charge=Mathf.Min(1.2f,charge+dt);
            if (!Input.GetMouseButtonUp(0)) return;
            thrown=true; tossTime=timer; black=beat==Beat.Stones || Random.value<(beat==Beat.Boat?.7f:.5f);
            for (int i=0;i<2;i++)
            {
                GameObject stone=GameObject.CreatePrimitive(PrimitiveType.Cube);
                stone.transform.SetParent(tray,false);
                stone.transform.localScale=Vector3.one*(i==0?.19f:.14f);
                stone.transform.localPosition=P(i==0?-.23f:.23f,0,.23f);
                stone.GetComponent<Renderer>().sharedMaterial=Paint((i==0)==black?0x201920:Ivory);
                Rigidbody rb=stone.AddComponent<Rigidbody>();
                rb.AddForce(P(i==0?.3f:-.32f,.07f,1.5f+2*Mathf.Clamp01(charge-.2f)),ForceMode.VelocityChange);
                rb.angularVelocity=Random.onUnitSphere*13;
            }
            Tone(430,.22f);
        }
        else if (timer-tossTime>2)
        {
            Destroy(tray.gameObject); castCooldown=5; story.throws++;
            SetMode(Mode.Explore);
            if (beat==Beat.Stones) Advance(Beat.Stones);
            Say((black?"乌陵 · 是":"土明 · 否")+(story.throws%4==0?"   老人说过，尽量自己做决定。":beat==Beat.Boat?black?"   我要上船。":"   我还在犹豫什么？":""));
        }
    }
    void LostStones()
    {
        Transform pair=Group("Lost stones",world,steps+Vector3.up*.75f);
        Ball(pair,P(-.18f,0),.24f,.22f,.24f,0x201920); Ball(pair,P(.18f,0),.24f,.22f,.24f,Ivory);
        Cut("两块石头滑出袋口。我捡起它们。是做一个受骗的人，还是继续做个冒险家？",5,steps,delegate { Destroy(pair.gameObject); Advance(Beat.Steps); });
    }
    void OilTick()
    {
        float turn=mx*.9f;
        look=Mathf.Clamp(look+turn,-30,30);
        tilt=Mathf.Clamp(tilt+turn+dt*(8*Mathf.Sin(timer*1.3f)+4*Mathf.Cos(timer*.68f)),-32,32);
        if (Mathf.Abs(tilt)>25) { progress=15; tilt=look=0; Tone(180,.4f); Say("油滴落了。回到长廊中段。",2); }
        if (Mathf.Abs(tilt)>15 && clock>lastWipe) { Tone(525,.15f,.09f); lastWipe=clock+.45f; }
        if (Mathf.Abs(tilt)<=15 && Mathf.Abs(look)>7) garden+=dt;
        progress=Mathf.Clamp(progress+input.z*dt,0,30);
        if (progress>=30)
        {
            story.oilGarden=garden>=8;
            SceneLine(story.oilGarden?"油还在，花园的色彩也留在了记忆里。明早去港口。":"两滴油都在。可我记得走廊两旁的花吗？明早去港口。",bench);
        }
    }
    void BeginClean()
    {
        SetMode(Mode.Clean); spin=0; cleaned=0; previous=Vector2.negativeInfinity;
        if (!dust) dust=new Texture2D(MaskW,MaskH,TextureFormat.RGBA32,false);
        dust.wrapMode=TextureWrapMode.Repeat; mask=new Color32[MaskW*MaskH];
        for (int i=0;i<mask.Length;i++) mask[i]=new Color32(129,101,74,(byte)(170+i*17%80));
        dust.SetPixels32(mask); dust.Apply();
    }
    Rect CleanRect() { return new Rect(Screen.width*.31f,Screen.height*.29f,Screen.width*.38f,Screen.height*.4f); }
    void CleanTick()
    {
        if (Input.GetMouseButton(1)) spin=Mathf.Repeat(spin+mx*.018f,1);
        Vector2 mouse=new Vector2(Input.mousePosition.x,Screen.height-Input.mousePosition.y);
        Rect rect=CleanRect();
        if (!Input.GetMouseButton(0) || !rect.Contains(mouse)) { previous=Vector2.negativeInfinity; return; }
        Vector2 uv=new Vector2((mouse.x-rect.x)/rect.width,1-(mouse.y-rect.y)/rect.height);
        if (float.IsInfinity(previous.x)) previous=uv;
        int count=1+Mathf.CeilToInt(Vector2.Distance(uv,previous)*30);
        for (int i=0;i<=count;i++)
        {
            Vector2 p=Vector2.Lerp(previous,uv,i/(float)count);
            int cx=(int)(Mathf.Repeat(p.x+spin,1)*MaskW),cy=(int)(p.y*MaskH);
            for(int y=Mathf.Max(0,cy-5);y<=Mathf.Min(cy+5,MaskH-1);y++) for(int x=-6;x<=6;x++)
            {
                int n=y*MaskW+(cx+x+MaskW)%MaskW;
                if (x*x+(cy-y)*(cy-y)<=36 && mask[n].a>0) { mask[n].a=0; cleaned++; }
            }
        }
        if (count>1 && clock>lastWipe) { Tone(240+Mathf.Min(count,6)*18,.1f,.035f); lastWipe=clock+.1f; }
        previous=uv; dust.SetPixels32(mask); dust.Apply(); progress=cleaned/(float)mask.Length;
        if (progress>=.9f)
        {
            Tone(1430,1); SceneLine(beat==Beat.Cups?"两名客人买走了杯子。老板：这是吉兆，留下来吧。":beat==Beat.Bottle?"山路漫长，客人口渴。不如用水晶杯卖薄荷茶？":"十一月过去了。船票和地图，哪一张才是我的路？",merchant.position+Vector3.up);
        }
    }
}
