using UnityEngine;

public partial class Journey
{
    Transform train,eagleA,eagleB,rider,pit,dustWind,column;
    Vector3 crossing, flightPos;
    float hawkPhase, digWait;
    readonly Vector3 watch=P(-12,23), cliff=P(0,13), hole=P(0,28);
    Transform Bird()
    {
        Transform bird=Group("Hawk",world,Vector3.zero);
        Ball(bird,Vector3.zero,.38f,.36f,1.3f,0x2c2121);
        for(int i=-1;i<=1;i+=2) Box(bird,P(i*.88f,0,.16f),1.8f,.09f,.56f,0x392421).localRotation=Quaternion.Euler(0,0,i*11);
        for (int i=0;i<12;i++) Ball(bird,P(0,-.6f*i),.15f,.15f,.5f,Gold);
        return bird;
    }
    void Desert()
    {
        if (story.Region==4)
        {
            Floor(0xe9bc6c,16,-6,126);
            Person(world,P(-2,5),0x384252); Person(world,P(-2,60),0x805544);
            Ball(world,P(0,60,.28f),1,.55f,1,Gold);
            train=Group("Caravan",world,P(4,5));
            for (int i=0;i<5;i++)
            {
                Transform camel=Group("Camel",train,P(0,i*3));
                Ball(camel,P(0,0,1.28f),1,1.2f,2,0xa56532);
                Ball(camel,P(0,.94f,1.84f),.54f,1.45f,.53f,0xb8783a);
                Ball(camel,P(0,1.24f,2.5f),.56f,.45f,.85f,0xb8783a);
                for (int j=0;j<4;j++) Stick(camel,P(j%2*.6f-.3f,j/2*1.1f-.54f,.61f),.18f,1.22f,Wood);
            }
            for (int i=0;i<5;i++) Tree(3+i*2,120,true);
        }
        else
        {
            Floor(0xbeb65f,26,-7,43);
            for (int i=0;i<10;i++) Tree((i%2==0?-1:1)*(8+i),3+i*3,true);
            Stick(world,P(0,12,.5f),3,1,Ivory); Stick(world,P(0,12,1.03f),2.7f,.08f,Sea);
            Person(world,P(2,11),0x277e83); Stick(world,P(2.6f,11,.44f),.46f,.88f,0xa65631);
            Box(world,P(6,34,1.8f),8,3.6f,5,0xa4543e,true);
            Person(world,P(6,30),0xecc777); Person(world,P(4,30),Ivory);
            eagleA=Bird(); eagleB=Bird();
            rider=Person(world,P(-3,24),0x261f29); Ball(rider,P(0,-1,.83f),1.1f,1.3f,2.1f,Ivory);
            Box(rider,P(.4f,.85f,1.55f),.08f,.09f,1.65f,0xc3dbea);
        }
    }
    void Pyramid(Transform root,Vector3 point,float h)
    {
        // Four sloping sides, built as overlapping wedges using a stepped silhouette.
        for (int i=0;i<32;i++) Box(root,point+Vector3.up*h*(i+.5f)/32,(32-i)*h/20,h/32,(32-i)*h/20,0xc99153);
    }
    void Finale()
    {
        Floor(0xe4ae5f,25,-8,42);
        if (story.Region==6)
        {
            Person(world,P(3,12),0x271f23); Person(world,P(-3,12),0xbc4e2e);
            for(int i=0;i<14;i++)
            {
                float x=(i%2==0?-1:1)*(7+i%4*3),z=4+i*2.6f;
                Box(world,P(x,z,1.26f),5,2.5f,4.4f,i%2==0?Ivory:0x954537,true);
                Person(world,P(x*.6f,z),0x685042);
            }
            Box(world,P(0,20,-1),340,1,340,0xe4ae5f);
            dustWind=Group("Wind",world,Vector3.zero);
            for(int i=0;i<64;i++) Ball(dustWind,Vector3.zero,.095f,.095f,.21f,Gold);
            column=Stick(world,P(0,97,36),4,74,Gold);
        }
        else
        {
            Pyramid(world,P(-30,64),19); Pyramid(world,P(1,61),27); Pyramid(world,P(34,60),16);
            pit=Stick(world,hole+Vector3.up*.02f,1.8f,.04f,0xba8036);
            Ball(world,hole+P(.85f,0,.2f),.25f,.22f,.4f,Gold);
            for (int i=0;i<95;i++) Ball(world,P(Mathf.Sin(i*9)*64,70,19+47*Mathf.Abs(Mathf.Sin(i*17))),.19f,.19f,.19f,Ivory);
        }
    }
    void DesertBeats()
    {
        switch(beat)
        {
            case Beat.Scholar: Line(P(-2,5),"向英国人借书","按 Tab 翻开典籍。合上书，听一听驼铃。",3); break;
            case Beat.Fire: Line(P(-2,60),"坐到篝火旁","赶驼人：地震夺走了果园。现在，眼前的火和明早的路就够了。",5); break;
            case Beat.Oasis: Line(P(0,119),"翻过最后一道沙丘","棕榈树！我们到了法尤姆。",3); break;
            case Beat.Well: Line(P(2,11),"到井边打水","她提起陶罐。水滴慢慢落下，周围忽然安静了。她叫法蒂玛。",4); break;
            case Beat.Water: Line(P(2,11),"第二日 · 再见法蒂玛","如果我留下来，绿洲会不会就是我的宝藏？",3); break;
            case Beat.Promise: Line(P(2,11),"第三日 · 听她的回答","法蒂玛：去吧。若我们的路注定交汇，你会回来的。",4); break;
            case Beat.Hawks: Target(watch,"登上观鹰点",delegate { SetMode(Mode.Track); pitch=-34; yaw=0; }); break;
            case Beat.Elders: Line(P(6,30),"向长老报告骑兵的预兆","长老：我们会准备迎战。若预言没有应验，你要以性命负责。",5); break;
            case Beat.Knight: Target(P(-3,24),"直面黑衣骑士",delegate { SetMode(Mode.Still); nextChime=0; }); break;
            case Beat.Cliff: Line(cliff,"面对部落首领","炼金术士：给他三天，他能化身为风。\n两度日落之后，约定的时刻到了。",6); break;
            case Beat.Wind: Target(cliff,"站到风里",delegate { SetMode(Mode.Breathe); }); break;
            case Beat.Dunes: Line(P(0,7),"翻越沙丘","星夜之下，三座金字塔越过沙丘出现在眼前。",6); break;
            case Beat.Dig: Target(hole,"跟随金甲虫 · 刨沙",delegate { SetMode(Mode.Dig); digWait=.3f; }); break;
        }
    }
    void DesertTick()
    {
        if (story.Region==4)
        {
            float z=Mathf.Clamp(pos.z,0,120);
            train.position=P(4+1.2f*Mathf.Sin(z*.11f),Mathf.Min(z+2,110));
            float night=Mathf.Clamp01(1-Mathf.Abs(60-z)/32);
            sun.intensity=1.25f-night; sky=Color.Lerp(RGB(0xffd39b),RGB(0x222d59),night);
            sun.transform.rotation=Quaternion.Euler(8+42*(1-night),-40+z,0);
        }
        if (story.Region==5)
        {
            rider.gameObject.SetActive(beat==Beat.Knight);
            crossing=watch+P(0,25,19);
            hawkPhase=(timer+4)%8-4;
            float phase=hawkPhase*Mathf.PI/4;
            for(int i=0;i<2;i++)
            {
                Transform eagle=i==0?eagleA:eagleB;
                int sign=i==0?1:-1;
                eagle.position=crossing+P(sign*13*Mathf.Sin(phase),6*(1-Mathf.Cos(phase)),sign*3*Mathf.Sin(phase*2));
                eagle.forward=P(sign*Mathf.Cos(phase),.5f*Mathf.Sin(phase),.46f*sign*Mathf.Cos(phase*2));
                for(int j=3;j<eagle.childCount;j++) eagle.GetChild(j).gameObject.SetActive(omen>.5f);
            }
        }
        if (story.Region==6)
        {
            column.gameObject.SetActive(mode==Mode.Flight);
            dustWind.gameObject.SetActive(mode==Mode.Flight || mode==Mode.Breathe);
            dustWind.position=mode==Mode.Flight?flightPos:pos+Vector3.up;
            for(int i=0;i<dustWind.childCount;i++)
            {
                float a=clock*6+i*2.4f,r=mode==Mode.Flight?.45f:1+story.charges*.3f;
                dustWind.GetChild(i).localPosition=P(Mathf.Cos(a)*r,Mathf.Sin(a)*r,(i/64f+clock*.65f)%1*2-1);
            }
        }
        if (story.Region==7) pit.localScale=P(1.8f+story.holes*.14f,1.8f+story.holes*.14f,.025f);
    }
    void Special()
    {
        switch(mode)
        {
            case Mode.Oath:
                progress=Key(KeyCode.E)?progress+dt:0;
                if (progress>=1.2f) SceneLine("老妇人：去埃及的金字塔吧。\n这也算解梦？我早知道是金字塔了！",pos+Vector3.up);
                break;
            case Mode.Oil: OilTick(); break;
            case Mode.Cast: CastTick(); break;
            case Mode.Clean: CleanTick(); break;
            case Mode.Track:
                Look();
                float angle=Vector3.Angle(view.transform.forward,crossing-view.transform.position);
                progress=Rules.Lock(progress,-pitch,angle,hawkPhase,omen>.9f && Key(KeyCode.E),dt);
                if (hawkPhase>=0 && hawkPhase<dt) Tone(1740,.52f,.2f,660);
                if (progress>=.6f) SceneLine("一阵暗红沙尘。骑兵正冲过棕榈林！必须立刻告诉长老。",crossing,4);
                break;
            case Mode.Still:
                if (input.sqrMagnitude>.15f && progress>.2f) Say("稳住呼吸，再试一次。",1);
                progress=Rules.Still(progress,input.magnitude,dt);
                if (progress>=4) SceneLine("骑士收起弯刀。勇气可嘉。明天日落，到南边找我。",rider.position+Vector3.up);
                break;
            case Mode.Breathe:
                if (Key(KeyCode.Space)) charge+=dt;
                bool released=Input.GetKeyUp(Bind(KeyCode.Space));
                if (Rules.Resonates(story.charges,charge,released,rhythmAssist))
                {
                    story.charges++; Tone(320+story.charges*140,1); charge=0;
                    if (story.charges==4) BeginFlight(); else Save();
                }
                else if (released) { charge=0; Say("跟着光环，再呼吸一次。",1.4f); }
                break;
            case Mode.Flight: FlightTick(); break;
            case Mode.Dig:
                digWait-=dt;
                if (digWait<=0 && Key(KeyCode.E))
                {
                    digWait=.55f; story.holes++; Tone(124,.22f,.25f,52);
                    if (story.holes<6) Save();
                    else
                    {
                        Person(world,hole+P(1,1),0x582f2a);
                        Cut("强盗夺走了黄金。头目笑道：我还梦见西班牙一座破教堂，无花果树下埋着宝藏呢！",6,hole,delegate {
                            SceneLine("我忍不住笑了。若没走到这里，我怎么会知道该去哪里挖？",hole,4);
                        });
                    }
                }
                break;
        }
    }
    void BeginFlight()
    {
        SetMode(Mode.Flight); body.gameObject.SetActive(false);
        flightPos=pos+Vector3.up*4; pitch=-14; yaw=0;
    }
    void FlightTick()
    {
        Look();
        Vector3 target=column.position;
        float edge=Flat(flightPos).magnitude;
        if (edge>94 || timer>38)
        {
            Vector3 inward=timer>38?target-flightPos:-flightPos;
            yaw=Mathf.MoveTowardsAngle(yaw,Mathf.Atan2(inward.x,inward.z)*Mathf.Rad2Deg,dt*92);
        }
        pitch=Mathf.Clamp(pitch,flightPos.y>58?6:-62,flightPos.y<7?-10:55);
        Quaternion rot=Quaternion.Euler(pitch,yaw,0);
        flightPos+=rot*Vector3.forward*dt*(sprint?28:18);
        Vector3 horizontal=Vector3.ClampMagnitude(Flat(flightPos),137);
        flightPos=horizontal+Vector3.up*Mathf.Clamp(flightPos.y,4,68);
        view.fieldOfView=Mathf.Lerp(view.fieldOfView,sprint?85:65,dt*3);
        view.transform.SetPositionAndRotation(flightPos-rot*Vector3.forward*6+Vector3.up,rot);
        if ((timer>=30 && Flat(flightPos-target).magnitude<18) || timer>=42)
        {
            body.gameObject.SetActive(true);
            SceneLine("首领放行了。修道院外，炼金术士把黄金分给我，独自策马远去。",pos+Vector3.up,5);
        }
    }
}
