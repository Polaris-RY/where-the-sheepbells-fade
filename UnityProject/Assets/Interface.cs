using UnityEngine;

public partial class Journey
{
    Font font;
    GUIStyle label,button;
    int dragged=-1;
    static readonly Color Amber=new Color(1,.81f,.43f), Ink=new Color(.05f,.10f,.14f,.88f);
    float w { get { return Screen.width; } }
    float h { get { return Screen.height; } }
    float scale { get { return Mathf.Clamp(Mathf.Min(w/1280,h/720),.58f,2); } }
    void InitUI()
    {
        font=Font.CreateDynamicFontFromOSFont(new[]{"Microsoft YaHei UI","Microsoft YaHei","SimHei","Noto Sans CJK SC","Arial"},32);
    }
    void Fill(Rect rect,Color tint)
    {
        Color old=GUI.color; GUI.color=tint; GUI.DrawTexture(rect,Texture2D.whiteTexture); GUI.color=old;
    }
    void TextAt(string text,float x,float y,int size,Color color,float span=0)
    {
        if (string.IsNullOrEmpty(text)) return;
        if (span==0) span=w*.89f;
        label.fontSize=Mathf.RoundToInt(size*scale);
        if (!editingKeys && !paused) text=KeyLabels(text);
        Rect rect=new Rect(x-span*.5f,y-50*scale,span,100*scale);
        label.normal.textColor=Color.black; GUI.Label(new Rect(rect.x+1,rect.y+2,rect.width,rect.height),text,label);
        label.normal.textColor=color; GUI.Label(rect,text,label);
    }
    void Caption(string text,float y,int size=21) { TextAt(text,w/2,h*y,size,Color.white); }
    bool Button(string text,float x,float y,float width=260)
    {
        button.fontSize=(int)(19*scale);
        return GUI.Button(new Rect(x-width*scale/2,y-21*scale,width*scale,42*scale),text,button);
    }
    void Bar(float value,float y)
    {
        Rect track=new Rect(w/2-130*scale,h*y,260*scale,5*scale);
        Fill(track,Ink); track.width*=Mathf.Clamp01(value); Fill(track,Amber);
    }
    void Segment(Vector2 a,Vector2 b,Color tint,float thickness=2)
    {
        Vector2 d=b-a; Matrix4x4 old=GUI.matrix;
        GUIUtility.RotateAroundPivot(Mathf.Atan2(d.y,d.x)*Mathf.Rad2Deg,a);
        Fill(new Rect(a.x,a.y,d.magnitude+1,thickness),tint); GUI.matrix=old;
    }
    void Ring(Vector2 center,float radius,Color tint)
    {
        Vector2 last=center+Vector2.right*radius;
        for (int i=1;i<=48;i++)
        {
            float a=i*Mathf.PI/24;
            Vector2 next=center+new Vector2(Mathf.Cos(a),Mathf.Sin(a))*radius;
            Segment(last,next,tint); last=next;
        }
    }
    void Marker(Vector3 point,string text,Color color,int size=18)
    {
        Vector3 v=view.WorldToScreenPoint(point);
        if (v.z>0) TextAt(text,v.x,h-v.y,size,color,370*scale);
    }
    void OnGUI()
    {
        if (!ready) return;
        if (label==null)
        {
            label=new GUIStyle(GUI.skin.label) { alignment=TextAnchor.MiddleCenter,wordWrap=true,font=font };
            button=new GUIStyle(GUI.skin.button) { font=font };
        }
        if (paused || beat==Beat.Credits) { Menu(); return; }
        if (omen>0) Fill(new Rect(0,0,w,h),new Color(.86f,.72f,.44f,.09f*omen));
        if (mode==Mode.Explore) ExploreUI();
        else if (mode==Mode.Cut)
        {
            Fill(new Rect(0,0,w,h*.07f),Ink); Fill(new Rect(0,h*.93f,w,h*.07f),Ink);
            if (beat!=Beat.Dunes) Caption("E    跳过",.965f,14);
        }
        else ChallengeUI();
        if (clock<subtitleUntil) Caption(subtitle,.815f,subtitleSize);
        if (!string.IsNullOrEmpty(diskError)) Caption(diskError,.22f,16);
    }
    void Menu()
    {
        Fill(new Rect(0,0,w,h),Ink);
        if (editingKeys) { KeyMenu(); return; }
        bool end=beat==Beat.Credits;
        TextAt(end?"牧羊少年奇幻之旅":"旅途中歇一歇",w/2,h*.18f,35,Amber);
        Caption(end?"旅程完结   ·   原著  保罗·柯艾略   /   Windbell  灰盒原型":title,.27f);
        if (!end)
        {
            if (Button("继续旅程    Esc",w/2,h*.355f)) Pause(false);
            if (Button("键位设置",w/2,h*.425f)) editingKeys=true;
            if (Button("节奏辅助    "+(rhythmAssist?"开":"关"),w/2,h*.495f)) rhythmAssist=!rhythmAssist;
            if (Button("字幕大小    "+subtitleSize,w/2,h*.565f)) subtitleSize=subtitleSize>=31?19:subtitleSize+4;
        }
        if (Button(confirmReset?"确认覆盖存档？":"重新开始",w/2,h*.64f))
        {
            if (!confirmReset) confirmReset=true;
            else { story=new Story(); Pause(false); BuildWorld(); Save(); }
        }
        if (Button("退出游戏",w/2,h*.73f)) Application.Quit();
        Caption(KeyLabels("WASD  移动     鼠标  环视     Shift  小跑     E  交互     H  找方向"),.85f,17);
        Caption(KeyLabels("F  口哨     空格 / 右键  预兆     Q  宝石     Tab  典籍"),.91f,17);
    }
    void ExploreUI()
    {
        if (reading)
        {
            Fill(new Rect(w*.08f,h*.52f,w*.84f,h*.48f),new Color(.59f,.41f,.22f,.96f));
            Caption("炼金术典籍     ·     哲人石   /   长生不老药   /   硫磺与水银",.68f,26);
            Caption("Tab    合上书，听听四周",.88f); return;
        }
        if (clock<titleUntil) TextAt(title,w/2,h*.14f,29,Amber);
        foreach (Spot s in spots)
        {
            if (Range(s.point)>14 && omen<.5f) continue;
            Marker(s.point+Vector3.up*(1.95f+.06f*Mathf.Sin(clock*3)),s==focus?"E  ·  "+s.label:"◆",s.optional?Color.white:Amber,s==focus?21:15);
        }
        if (story.Region==1)
        {
            foreach (Sheep s in flock)
            {
                string icon=s.state==Activity.Alert?"♪":s.state==Activity.Sleep && (clock<s.until || Range(s.root.position)<5)?"Zzz":omen>.4f && !story.Has(s.id)?"◆":"";
                Marker(s.root.position+Vector3.up*1.5f,icon,Amber,22);
            }
            if (clock<sheepUntil)
            {
                string count="";
                for (int i=0;i<5;i++) count+=story.Has(i)?" ● ":" ○ ";
                TextAt(count,w/2,h*.075f,24,Amber);
                if (clock-waveTime<1)
                {
                    GroundRipple(waveSize*(clock-waveTime));
                    if (strongWave) GroundRipple(waveSize*(clock-waveTime)*.82f);
                }
            }
            if (charging) Bar(charge/1.5f,.72f);
        }
        if (beat==Beat.Wake) { Caption("W A S D    醒来      ·      鼠标环视      ·      Esc 暂停",.87f); return; }
        bool help=Key(KeyCode.H) || clock-lastMove>14 || clock<titleUntil;
        string hint="";
        if (beat==Beat.Flock)
        {
            if (!story.omen && Range(hill)<4) hint=AtOverlook()?"长按空格，倾听海风":"从朝向教堂一侧的台阶走上高坡";
            else if (story.Count==0 || help) hint="轻按 F 唤回羊群    ·    长按 F 唤醒睡羊    ·    东南高坡有海风";
        }
        if (beat==Beat.Steps && Range(steps)<2) hint="Q    取出羊皮袋";
        if (beat==Beat.Stones && Range(P(2,36))<2) hint="Q    取出宝石，第一次占卜";
        if (story.Region==4 && beat!=Beat.Scholar && !story.readBook) hint="Tab    翻开炼金术典籍";
        if (beat==Beat.Bench && Range(bench)<6) hint="长按空格，观察老人斗篷下的微光";
        if (beat==Beat.Boat && clock<titleUntil+12) hint="Q    乌陵与土明    ·    试试再按一次 F";
        if (help && Range(Goal())>1.8f)
        {
            float angle=Vector3.SignedAngle(Flat(view.transform.forward),Flat(Goal()-pos),Vector3.up);
            string name=beat==Beat.Flock?(story.Count>=4&&!story.omen?"高坡":"羊群"):spots.Count>0?spots[0].label:"";
            TextAt((Mathf.Abs(angle)<18?"前方":angle<0?"← 左转":"右转 →")+"    "+name+"    "+Mathf.RoundToInt(Range(Goal()))+" m",w/2,h*.24f,18,Amber);
        }
        if (hint=="" && clock<titleUntil) hint="走近光点并面向它按 E    ·    按住 H 指路";
        if (story.Region==3 && beat>=Beat.Cups && help) TextAt("盘缠  "+story.Funds+"%    ·    "+Translate("山上的茶真好喝"),w/2,h*.32f,18,Amber);
        Caption(hint,.93f,18);
    }
    void GroundRipple(float radius)
    {
        Vector3 last=Vector3.zero;
        for (int i=0;i<=64;i++)
        {
            Vector3 point=view.WorldToScreenPoint(waveOrigin+Quaternion.Euler(0,i*360f/64,0)*Vector3.forward*radius);
            point.y=h-point.y;
            if (last.z>.2f && point.z>.2f) Segment(last,point,strongWave?Amber:Color.white);
            last=point;
        }
    }
    void ChallengeUI()
    {
        switch(mode)
        {
            case Mode.Dream:
                Fill(new Rect(0,0,w,h),new Color(.23f,.05f,.04f,.88f));
                Caption("梦里，先看见了什么？    "+fragment+" / 3",.27f,26);
                string[] images={"牧场上的羊群","玩耍的孩童","金字塔与宝藏"};
                for (int i=0;i<3;i++)
                {
                    int id=i;
                    if (Button(images[id],w/2,h*(.42f+.12f*i)))
                    {
                        if (id!=fragment) { Say("再想想画面出现的顺序。",1); break; }
                        Tone(540+fragment*90,.32f); if (++fragment==3) SetMode(Mode.Oath); break;
                    }
                }
                break;
            case Mode.Oath: Caption("长按 E 立誓   ·   找到宝藏后，分出十分之一",.63f); Bar(progress/1.2f,.69f); break;
            case Mode.Oil: OilUI(); break;
            case Mode.Cast: Caption(thrown?"看那颗较大的石头落定……":"按住鼠标左键蓄力，松开抛石",.88f); Bar(charge/1.2f,.92f); break;
            case Mode.Clean:
                Fill(new Rect(0,0,w,h),Ink);
                Rect r=CleanRect(); Fill(r,RGB(0x87cfcf));
                for(int i=0;i<8;i++) Fill(new Rect(r.x+Mathf.Repeat(i/8f-spin,1)*r.width,r.y,r.width*.032f,r.height),new Color(1,1,1,.33f));
                GUI.DrawTextureWithTexCoords(r,dust,new Rect(spin,0,1,1));
                Caption((beat==Beat.Cups?"水杯":beat==Beat.Bottle?"雕花酒瓶":"水晶灯")+"    ·    "+Mathf.RoundToInt(progress*100)+"%",.2f,25);
                Caption("左键拖动擦拭   ·   右键旋转器皿   ·   擦净 90%",.9f,18); break;
            case Mode.Build: BuildUI(); break;
            case Mode.Track:
                Ring(new Vector2(w/2,h/2),11*scale,Amber);
                if (omen>.5f) Marker(crossing,hawkPhase>=0 && hawkPhase<=2.5f?"◎":"·",Amber,33);
                Caption("长按空格，抬头对准双鹰交汇点，听到鹰啼后按住 E",.87f); Bar(progress/.6f,.92f); break;
            case Mode.Still: Caption("松开方向键，保持静止",.72f); Bar(progress/4,.8f); break;
            case Mode.Breathe:
                if (story.charges==3) { Caption("长按空格两秒，融入风中",.72f); Bar(charge/2,.8f); break; }
                Vector2 center=new Vector2(w/2,h/2);
                Ring(center,62*scale,Amber); Ring(center,Mathf.Max(4,158-60*charge)*scale,Color.white);
                Caption(new[]{"沙漠","风","太阳"}[story.charges],.5f,24);
                Caption("按住空格吸气，两圈重合时松开",.82f); break;
            case Mode.Flight: Caption(timer<5?"鼠标转向    ·    Shift 加速":timer>=30?"飞向金色光柱":"",.9f); break;
            case Mode.Dig: Caption("按住 E 刨沙     "+story.holes+" / 6",.85f); break;
        }
    }
    void OilUI()
    {
        Fill(new Rect(0,0,w,h),new Color(.24f,.19f,.14f,.9f));
        for(int side=-1;side<=1;side+=2) for(int i=0;i<6;i++)
        {
            float t=(i+progress*.7f)%6/6;
            Fill(new Rect(w*(.5f+side*(.1f+.38f*t)-look*.002f),h*(.43f-.36f*t),w*.055f*t,h*.82f*t),garden>=8?Amber:RGB(0x92a89c));
        }
        Caption("W / S 前进后退    ·    鼠标左右平衡勺子，别忘了看看两边",.14f,20);
        Vector2 center=new Vector2(w/2,h*.68f);
        Matrix4x4 old=GUI.matrix; GUIUtility.RotateAroundPivot(tilt,center);
        Fill(new Rect(center.x-120*scale,center.y,240*scale,9*scale),Mathf.Abs(tilt)>15?Color.red:Color.white);
        TextAt("●   ●",center.x+tilt*scale*2,center.y-12*scale,22,Amber); GUI.matrix=old;
        Bar(progress/30,.9f);
    }
    void BuildUI()
    {
        Fill(new Rect(0,0,w,h),Ink); Caption("拖动两件物品，放入上方对应位置",.21f,24);
        string[] names=beat==Beat.Rack?new[]{"木架","水晶瓶"}:new[]{"遮阳棚","茶壶"};
        Event ev=Event.current;
        for (int i=0;i<2;i++)
        {
            float x=w*(.35f+i*.3f);
            Rect drop=new Rect(x-w*.1f,h*.32f,w*.2f,h*.16f),item=new Rect(x-w*.1f,h*.64f,w*.2f,h*.11f);
            bool placed=(pieces&(1<<i))!=0;
            Fill(drop,placed?RGB(Leaf):RGB(Wood)); TextAt(names[i],x,drop.center.y,20,Color.white);
            if (placed) continue;
            Fill(item,RGB(Sea)); TextAt(names[i],x,item.center.y,20,Color.white);
            if (ev.type==EventType.MouseDown && item.Contains(ev.mousePosition)) dragged=i;
            if (dragged!=i) continue;
            TextAt(names[i],ev.mousePosition.x,ev.mousePosition.y,20,Amber);
            if (ev.type==EventType.MouseUp)
            {
                if (drop.Contains(ev.mousePosition)) { pieces|=1<<i; Tone(650,.24f); }
                dragged=-1;
                if (pieces==3) SceneLine(beat==Beat.Rack?"展架引来了客人。盘缠已经攒了四成。":"茶香飘下了石阶。旅费终于攒够了！",pos+Vector3.up);
            }
        }
    }
}
