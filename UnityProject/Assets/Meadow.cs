using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public partial class Journey
{
    readonly Vector3 hill=P(12.5f,35,1.8f), gate=P(0,45), tree=P(-2,4);
    readonly List<Sheep> flock=new List<Sheep>();
    enum Activity { Graze, Sleep, Bush, Alert, Follow, Arrived }
    class Sheep
    {
        public int id;
        public Activity state;
        public Vector3 home;
        public Transform root,head;
        public NavMeshAgent agent;
        public float until,repath;
    }
    NavMeshDataInstance nav;
    NavMeshData mesh;
    Transform book, crook, door, chest, vision;
    float sheepUntil, waveTime, waveSize;
    Vector3 waveOrigin;
    bool strongWave;
    bool AtOverlook() { return Range(hill)<4 && pos.y>1.4f; }
    void ClearNav()
    {
        if (nav.valid) nav.Remove();
        if (mesh) Destroy(mesh);
    }
    void Meadow()
    {
        Floor(0x94ab55,28,-6,50);
        Box(world,P(0,2,.02f),10,.035f,12,0xbeb499);
        for (int side=-1;side<=1;side+=2)
        {
            Box(world,P(side*5,2,1.6f),.45f,3.2f,12,Ivory,true);
            Box(world,P(side*3.45f,8,2),3.3f,4,.7f,Ivory,true);
            Box(world,P(side*14.7f,45,.68f),26,1.36f,.23f,Wood,true);
            for (int i=0;i<6;i++) Tree(side*(22+i%2*2),10+i*6);
        }
        Box(world,P(0,8,4),4,.8f,.8f,Ivory,true);
        Tree(tree.x,tree.z); Tree(14,19);
        book=Box(world,P(0,1,.19f),.52f,.21f,.68f,0xa04435);
        crook=Stick(world,P(1.1f,7,1),.09f,2,Wood);
        door=Box(world,gate+Vector3.up*.68f,3.4f,1.36f,.32f,Wood,true);
        chest=Box(world,tree+P(.86f,0,.31f),1.1f,.62f,.72f,Gold);
        vision=Group("Dream",world,P(0,16,8));
        for (int i=-1;i<=1;i++) Pyramid(vision,P(i*4,0),i==0?4:2.5f);
        vision.gameObject.SetActive(false);
        Box(world,P(-15,17,.4f),3,.8f,1.2f,0xb5ab93,true);
        Box(world,P(-15,17,.82f),2.7f,.04f,1,Sea);
        Box(world,P(-10,14,.5f),1.8f,1,.9f,Wood,true);
        Ball(world,P(-10,14,1.25f),.8f,.52f,.75f,Ivory);
        Box(world,P(16,18,.55f),2,1.1f,1.5f,0xe5b351,true);
        Box(world,P(-10,28,.85f),10,1.7f,.6f,0xa88668,true);
        for (int i=0;i<6;i++) Ball(world,P(-14+i*1.45f,28,.93f),2,2,1.6f,Leaf);
        // The broken wall has two accessible ends and a raised whistle point.
        for (int i=1;i<=8;i++)
        {
            Box(world,P(-10,20+i*.58f,i*.083f),4,i*.166f,.6f,0xc3ab86,true);
            Box(world,P(16,29+i*.55f,i*.1125f),6,i*.225f,.56f,0x9caa54,true);
        }
        Box(world,P(12.5f,35.8f,.9f),6,1.8f,4.5f,0x99aa52,true);
        Box(world,P(0,85,-1),160,.4f,70,Sea);
        if (story.Epilogue) { spawn=P(0,6,.1f); yaw=220; return; }
        NavMeshBuildSettings settings=NavMesh.GetSettingsByIndex(0);
        settings.agentRadius=.42f; settings.agentHeight=1.1f; settings.agentClimb=.34f;
        settings.overrideVoxelSize=true; settings.voxelSize=.09f;
        mesh=NavMeshBuilder.BuildNavMeshData(settings,sources,new Bounds(P(0,0,22),new Vector3(65,24,65)),Vector3.zero,Quaternion.identity);
        if (mesh) nav=NavMesh.AddNavMeshData(mesh);
        SpawnSheep(P(0,13),Activity.Graze);
        SpawnSheep(P(-13,18),Activity.Graze);
        SpawnSheep(P(15,20),Activity.Sleep);
        SpawnSheep(P(-9,30),Activity.Bush);
        SpawnSheep(hill+P(0,0,.04f),Activity.Graze);
    }
    Transform Wool(Transform parent,Vector3 at)
    {
        Transform root=Group("Sheep",parent,at);
        Ball(root,P(0,0,.63f),.88f,.78f,1.16f,Ivory);
        for (int i=-1;i<=1;i+=2) for (int j=-1;j<=1;j+=2)
            Stick(root,P(.23f*i,.32f*j,.23f),.13f,.46f,0x453431);
        Ball(root,P(0,-.53f,.73f),.29f,.33f,.31f,Ivory);
        Transform head=Group("Head",root,P(0,.45f,.85f));
        Ball(head,P(0,.12f),.43f,.49f,.49f,0x493b37);
        Ball(head,P(0,.1f,.2f),.52f,.22f,.43f,Ivory);
        for (int i=-1;i<=1;i+=2)
        {
            Ball(head,P(.23f*i,.1f,.08f),.28f,.11f,.12f,0x493b37);
            Ball(head,P(.115f*i,.325f,.02f),.055f,.06f,.05f,Ivory);
        }
        return root;
    }
    void SpawnSheep(Vector3 at,Activity start)
    {
        int id=flock.Count;
        Transform root=Wool(world,at);
        Sheep s=new Sheep { id=id,home=at,root=root,head=root.Find("Head"),state=story.Has(id)?Activity.Follow:start };
        NavMeshHit hit;
        if (NavMesh.SamplePosition(at,out hit,2,NavMesh.AllAreas))
        {
            root.position=hit.position; s.agent=root.gameObject.AddComponent<NavMeshAgent>();
            s.agent.radius=.6f; s.agent.height=1; s.agent.angularSpeed=300; s.agent.acceleration=9;
            s.agent.avoidancePriority=30+id*5; s.agent.stoppingDistance=.28f;
        }
        flock.Add(s);
    }
    void MeadowBeats()
    {
        book.gameObject.SetActive(beat<=Beat.Book); crook.gameObject.SetActive(beat<=Beat.Staff);
        chest.gameObject.SetActive(beat>=Beat.Treasure);
        door.GetComponent<Renderer>().sharedMaterial=Paint(beat==Beat.Gate?Gold:Wood);
        if (beat==Beat.Book) Line(P(0,1),"拾起厚书","白天读，晚上枕。昨晚，我又做了那个梦。",2.8f);
        if (beat==Beat.Dream) Target(tree,"仰望无花果树",delegate {
            vision.gameObject.SetActive(true); Tone(520,2); Cut("金字塔……同一个梦，已经是第二次了。",3,P(0,14,8),delegate { vision.gameObject.SetActive(false); Advance(Beat.Dream); });
        });
        if (beat==Beat.Staff) Line(P(1.1f,7),"拿起牧羊杖","轻按 F 唤回羊群。睡着的那只，得吹得久一些。",3);
        if (beat==Beat.Flock || beat==Beat.Gate)
        {
            Target(gate,"打开木门",delegate {
                if (beat!=Beat.Gate) { Say(story.Count<5?"还有羊落在了后面。":"先到东南高坡听听海风。"); return; }
                door.gameObject.SetActive(false); SceneLine("塔里法  ·  3 公里",P(0,46,2),4);
            });
            if (!story.table) Target(P(-10,14),"看看剪刀和羊毛袋",delegate {
                story.table=true; Say("再过四天就能见到布商的女儿了。这回该给她讲什么故事呢？",5); Refresh(); Save();
            },true);
        }
        if (beat==Beat.Treasure) Line(tree+Vector3.right,"挖开树根旁的土","金币、宝石……还有一路陪我走来的两块石头。原来就在这里。",5);
        if (beat==Beat.Coin) Line(tree+Vector3.right,"在树根旁放下一枚金币","我记得那道珠帘后的约定。宝藏的十分之一，留给塔里法的老妇人。",4);
        if (beat==Beat.Home) Stick(world,tree+P(.4f,.66f,.065f),.24f,.06f,Gold);
        if (beat==Beat.Home) Target(P(0,8),"朝南方出发",delegate { SceneLine("风从海峡那边吹来。\n我来了，法蒂玛。",P(0,9,1),6); });
    }
    void Whistle()
    {
        if (Down(KeyCode.F) && cooldown<=0) { charging=true; charge=0; }
        if (!charging) return;
        charge=Mathf.Min(1.5f,charge+dt);
        if (Key(KeyCode.F) && charge<1.5f) return;
        charging=false; strongWave=charge>=.4f; cooldown=strongWave?holdCooldown:tapCooldown;
        waveTime=clock; waveOrigin=pos; waveSize=Rules.Radius(charge); sheepUntil=clock+3;
        Tone(1040,strongWave?.72f:.25f,.22f,strongWave?1510:1260);
        if (strongWave) Tone(1380,.55f,.18f,1180,.54f);
        foreach (Sheep s in flock)
        {
            if (story.Has(s.id) || s.state==Activity.Alert) continue;
            Vector3 at=s.root.position,screen=view.WorldToViewportPoint(at+Vector3.up*.6f);
            bool clear=!Physics.Linecast(pos+Vector3.up*1.35f,at+Vector3.up*.75f,Solid);
            bool seen=screen.z>0 && screen.x>0 && screen.x<1 && screen.y>0 && screen.y<1 && clear;
            bool gap=clear && (pos.z>28.3f || pos.x>-5 || pos.x< -15);
            if (Rules.Heard(s.id,Vector3.Distance(pos,at),charge,seen,gap,pos.y>1))
            {
                s.state=Activity.Alert; s.until=clock+.8f;
                if (s.agent && s.agent.isOnNavMesh) s.agent.ResetPath();
                if (Range(at)>.01f) s.root.forward=Flat(pos-at).normalized;
            }
            else if (Range(at)<waveSize && s.state==Activity.Sleep) s.until=clock+1.5f;
            else if (Range(at)<waveSize && s.state==Activity.Bush) Say("墙挡住了声音。绕到缺口，或登上石阶长吹。",3);
        }
        charge=0;
    }
    void TickFlock()
    {
        foreach (Sheep s in flock)
        {
            if (s.state==Activity.Alert && clock>=s.until)
            {
                s.state=Activity.Follow;
                if (story.Recruit(s.id)) { Tone(650+70*story.Count,.55f); Save(); }
            }
            bool graze=s.state==Activity.Graze;
            s.head.localRotation=Quaternion.Euler(graze?42+7*Mathf.Sin(clock*3+s.id):s.state==Activity.Sleep?65+6*Mathf.Sin(clock*5):0,0,0);
            if (!graze && !story.Has(s.id)) continue;
            bool gather=Range(gate)<6 && !graze;
            float a=(s.id-2)*28;
            Vector3 target=gather?gate+P((s.id-2)*1.55f,-2.8f):pos-player.rotation*Quaternion.Euler(0,a,0)*Vector3.forward*3.55f;
            if (!graze) s.state=gather && Vector3.Distance(s.root.position,target)<.85f?Activity.Arrived:Activity.Follow;
            if (s.agent && s.agent.isOnNavMesh)
            {
                if (clock<s.repath) continue;
                s.repath=clock+(graze?4:.26f);
                if (graze) target=s.home+P(Mathf.Sin(clock+s.id),Mathf.Cos(clock*2));
                NavMeshHit hit;
                if (NavMesh.SamplePosition(target,out hit,2,NavMesh.AllAreas) || NavMesh.SamplePosition(pos,out hit,2,NavMesh.AllAreas))
                {
                    s.agent.speed=graze?.36f:5.3f; s.agent.SetDestination(hit.position);
                }
            }
            else if (!graze) s.root.position=Vector3.MoveTowards(s.root.position,target,dt*4);
        }
    }
}
