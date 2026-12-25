using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public partial class Journey
{
    const int Solid=1<<8, Wood=0x855336, Ivory=0xffedcd, Gold=0xffbe42, Leaf=0x518259, Sea=0x509fa9;
    readonly Dictionary<int,Material> paints=new Dictionary<int,Material>();
    Material template;
    readonly List<NavMeshBuildSource> sources=new List<NavMeshBuildSource>();
    class Spot
    {
        public Vector3 point;
        public string label;
        public Action action;
        public bool optional;
    }
    readonly List<Spot> spots=new List<Spot>();
    Spot focus;
    Transform trail, beam;
    Vector3 spawn;
    Color sky;
    float startZ, endZ, width;
    static Color RGB(int c) { return new Color((c>>16&255)/255f,(c>>8&255)/255f,(c&255)/255f); }
    Material Paint(int c)
    {
        if (!paints.ContainsKey(c))
        {
            if (!template) template=Resources.Load<Material>("Greybox");
            Material m=template?new Material(template):new Material(Shader.Find("Standard")); m.color=RGB(c); m.SetFloat("_Glossiness",.12f);
            if (c==Gold) { m.EnableKeyword("_EMISSION"); m.SetColor("_EmissionColor",RGB(c)*1.6f); }
            paints.Add(c,m);
        }
        return paints[c];
    }
    Transform Group(string label,Transform parent,Vector3 at)
    {
        Transform t=new GameObject(label).transform; t.SetParent(parent,false); t.localPosition=at; return t;
    }
    Transform Shape(Transform parent,PrimitiveType kind,Vector3 at,Vector3 scale,int color,bool solid=false)
    {
        GameObject go=GameObject.CreatePrimitive(kind);
        Transform t=go.transform; t.SetParent(parent,false); t.localPosition=at; t.localScale=scale;
        go.GetComponent<Renderer>().sharedMaterial=Paint(color);
        if (solid)
        {
            go.layer=8;
            if (story.Region==1) sources.Add(new NavMeshBuildSource { shape=NavMeshBuildSourceShape.Box,
                transform=Matrix4x4.TRS(t.position,t.rotation,Vector3.one),size=t.lossyScale });
        }
        else { Collider co=go.GetComponent<Collider>(); co.enabled=false; Destroy(co); }
        return t;
    }
    Transform Box(Transform root,Vector3 center,float x,float y,float z,int color,bool solid=false)
    { return Shape(root,PrimitiveType.Cube,center,new Vector3(x,y,z),color,solid); }
    Transform Ball(Transform root,Vector3 center,float x,float y,float z,int color)
    { return Shape(root,PrimitiveType.Sphere,center,new Vector3(x,y,z),color); }
    Transform Stick(Transform root,Vector3 center,float diameter,float height,int color)
    { return Shape(root,PrimitiveType.Cylinder,center,new Vector3(diameter,height*.5f,diameter),color); }
    Transform Person(Transform parent,Vector3 at,int cloth,bool hero=false)
    {
        Transform root=Group(hero?"牧羊人":"旅人",parent,at);
        if (!hero) root.localRotation=Quaternion.Euler(0,180,0);
        for (int side=-1;side<=1;side+=2)
        {
            Transform leg=Group("Boot",root,P(side*.14f,0,.62f));
            Box(leg,P(0,0,-.27f),.18f,.55f,.19f,0x483534);
            Box(leg,P(0,.055f,-.54f),.19f,.15f,.29f,Wood);
            if (hero) { if (side<0) leftFoot=leg; else rightFoot=leg; }
            Ball(root,P(side*.31f,0,.97f),.2f,.61f,.23f,cloth);
        }
        Stick(root,P(0,0,.88f),.59f,.74f,cloth);
        Stick(root,P(0,0,.82f),.6f,.11f,Wood);
        Ball(root,P(0,0,1.46f),.46f,.5f,.46f,0xc98554);
        Ball(root,P(0,-.04f,1.58f),.49f,.36f,.48f,hero?0x502e28:Ivory);
        Ball(root,P(0,0,1.25f),.72f,.21f,.61f,hero?0xd6552e:0xe4b660);
        if (hero) Box(root,P(-.13f,-.31f,.95f),.43f,.45f,.22f,0x9d5433);
        return root;
    }
    void Tree(float x,float z,bool palm=false)
    {
        Box(world,P(x,z,1.7f),.62f,3.4f,.62f,Wood,true);
        for (int i=0;i<7;i++)
        {
            Quaternion q=Quaternion.Euler(0,i*52,0);
            Transform branch=Ball(world,P(x,z,3.6f+.28f*(i%3))+q*Vector3.forward*1.18f,palm?.72f:2.9f,palm?.34f:2.4f,3.6f,i%2==0?Leaf:0x83a352);
            branch.rotation=q*Quaternion.Euler(palm?16:4,0,0);
        }
    }
    void Floor(int color,float halfWidth,float minZ,float maxZ)
    {
        startZ=minZ; endZ=maxZ; width=halfWidth;
        float mid=(minZ+maxZ)/2;
        Box(world,P(0,mid,-.35f),2*width,.7f,endZ-startZ,color,true);
        for (int i=-1;i<=1;i+=2)
        {
            Boundary(P(i*width,mid,1),.5f,maxZ-minZ);
            Boundary(P(0,i<0?minZ:maxZ,1),width*2,.5f);
        }
        Box(world,P(0,mid,.007f),2.7f,.012f,maxZ-minZ,story.Region==1||story.Epilogue?0xdcb878:0xeab875);
        for (int i=0;i<22;i++)
        {
            float z=minZ+(i%11)*(maxZ-minZ)/10;
            Ball(world,P((i<11?-1:1)*(width+10),z,-3),22,11+Mathf.Sin(i*5)*7,24,story.Region==1||story.Epilogue?0x78968a:0xc38258);
        }
    }
    void Boundary(Vector3 at,float x,float z)
    {
        Transform t=Box(world,at,x,4,z,Wood,true); t.GetComponent<Renderer>().enabled=false;
    }
    void BuildWorld()
    {
        ClearNav(); motor.enabled=false;
        if (world) { world.gameObject.SetActive(false); Destroy(world.gameObject); }
        sources.Clear(); flock.Clear(); spots.Clear();
        world=Group("Chapter "+story.Chapter,transform,Vector3.zero);
        SetMode(Mode.Explore); reading=false; omen=cooldown=castCooldown=0; arm=4; vertical=0;
        afterCut=null; dragged=-1; nextChime=clock; waveSize=0;
        spawn=P(0,0,.15f); yaw=0; pitch=18; subtitleUntil=0; sheepUntil=0;
        trail=Group("Levanter",world,Vector3.zero);
        for (int n=0;n<30;n++) Ball(trail,Vector3.zero,.09f,.09f,.24f,Gold);
        beam=Stick(world,Vector3.zero,.14f,3,Gold);
        switch (story.Region)
        {
            case 1: case 8: Meadow(); break;
            case 2: Tarifa(); break;
            case 3: Tangier(); break;
            case 4: case 5: Desert(); break;
            default: Finale(); break;
        }
        if (story.positioned && Mathf.Abs(story.x)<width && story.z>startZ && story.z<endZ)
        {
            spawn=P(story.x,story.z,story.y+.05f); yaw=story.yaw;
        }
        player.SetPositionAndRotation(spawn,Quaternion.Euler(0,yaw,0)); motor.enabled=true;
        title=new[]{"","Ⅰ    苏醒与山谷","Ⅱ    风起直布罗陀","Ⅲ    蒙尘的水晶与薄荷茶","Ⅳ    撒哈拉的沉默","法尤姆  ·  双鹰预兆","Ⅴ    化身为风","吉萨  ·  星夜","安达卢西亚  ·  归途"}[story.Region];
        titleUntil=clock+4; Refresh(); Animate(); CameraTick(true);
    }
    void Refresh()
    {
        spots.Clear(); focus=null; lastMove=clock;
        switch (story.Region)
        {
            case 1: case 8: MeadowBeats(); break;
            case 2: case 3: TownBeats(); break;
            default: DesertBeats(); break;
        }
        bool night=beat==Beat.Steps || beat==Beat.Knight || story.Region==7;
        bool dusk=story.Epilogue || beat==Beat.Elders || beat==Beat.Farewell;
        sky=RGB(night?0x223459:dusk?0xffbc86:0x94cedd);
        RenderSettings.fog=true; RenderSettings.fogMode=FogMode.ExponentialSquared;
        RenderSettings.fogDensity=story.Region==4?.009f:.014f;
        RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
        RenderSettings.ambientLight=RGB(night?0x555a85:0xbab0aa);
        sun.transform.rotation=Quaternion.Euler(dusk?19:42,-43,0);
        sun.color=RGB(night?0xabbaed:dusk?0xffaa5a:0xffe8bc); sun.intensity=night?.65f:1.18f;
    }
    void Target(Vector3 point,string label,Action action,bool optional=false)
    {
        spots.Add(new Spot { point=point,label=label,action=action,optional=optional });
    }
    void Line(Vector3 point,string label,string text,float duration=4)
    {
        Target(point,label,delegate { SceneLine(text,point+Vector3.up,duration); });
    }
    void FindFocus()
    {
        focus=null; float best=float.PositiveInfinity;
        foreach (Spot s in spots)
        {
            Vector3 delta=Flat(s.point-pos);
            float score=Rules.Focus(delta.magnitude,delta.magnitude<.35f?1:Vector3.Dot(delta.normalized,player.forward));
            if (score<best) { best=score; focus=s; }
        }
    }
    Vector3 Goal()
    {
        if (beat==Beat.Flock)
        {
            if (!story.omen && story.Count>=4) return P(12.5f,28);
            if (!story.omen && story.Count>=4) return hill;
            Sheep closest=null;
            foreach (Sheep s in flock) if (!story.Has(s.id) && (closest==null || Range(s.root.position)<Range(closest.root.position))) closest=s;
            if (closest!=null) return closest.root.position;
        }
        foreach (Spot s in spots) if (!s.optional) return s.point;
        return pos;
    }
    void TickWorld()
    {
        if (story.Region==2 || story.Region==3) TownTick();
        if (story.Region>=4 && !story.Epilogue) DesertTick();
        view.backgroundColor=RenderSettings.fogColor=Color.Lerp(sky,RGB(0xdec49a),omen*.45f);
        Vector3 to=Goal()-pos;
        bool reveal=omen>.2f && mode==Mode.Explore && to.magnitude>1;
        beam.gameObject.SetActive(reveal); beam.position=pos+to+Vector3.up*1.65f;
        trail.gameObject.SetActive(reveal);
        if (reveal)
        {
            for (int i=0;i<trail.childCount;i++)
            {
                float t=(clock*.3f+i/(float)trail.childCount)%1;
                Transform dot=trail.GetChild(i);
                dot.position=pos+to*t+P(.33f*Mathf.Sin(15*t+clock),0,.8f+.28f*Mathf.Cos(16*t));
                dot.forward=to;
            }
        }
    }
}
