using System;
using System.IO;
using UnityEngine;

public partial class Journey : MonoBehaviour
{
    public float walk = 2.2f, run = 4.5f, mouseSensitivity = 2.2f;
    public float tapCooldown = 1, holdCooldown = 2.5f;
    public bool rhythmAssist;
    public int subtitleSize = 23;
    enum Mode { Explore, Cut, Dream, Oath, Oil, Cast, Clean, Build, Track, Still, Breathe, Flight, Dig }
    Mode mode;
    Story story = new Story();
    Beat beat { get { return story.beat; } }
    Camera view;
    Transform player, body, staff, leftFoot, rightFoot, world;
    CharacterController motor;
    Light sun;
    float dt, clock, yaw, pitch, vertical, gait, arm, omen, timer, progress, charge, cooldown, castCooldown;
    float subtitleUntil, titleUntil, lastMove;
    bool paused, reading, walking, charging, ready, confirmReset;
    string subtitle, title, saveFile, diskError;
    Action afterCut;
    float cutLength;
    Vector3 cutFocus;
    Vector3 pos { get { return player.position; } }
    float mx { get { return Input.GetAxisRaw("Mouse X"); } }
    float my { get { return Input.GetAxisRaw("Mouse Y"); } }
    bool sprint { get { return Key(KeyCode.LeftShift) || Key(KeyCode.RightShift); } }
    bool Key(KeyCode key) { return Input.GetKey(Bind(key)); }
    bool Down(KeyCode key) { return Input.GetKeyDown(Bind(key)); }
    static Vector3 P(float x, float z, float y = 0) { return new Vector3(x,y,z); }
    static Vector3 Flat(Vector3 v) { v.y=0; return v; }
    float Range(Vector3 location) { return Flat(pos-location).magnitude; }
    Vector3 input
    {
        get { return P((Key(KeyCode.D)?1:0)-(Key(KeyCode.A)?1:0), (Key(KeyCode.W)?1:0)-(Key(KeyCode.S)?1:0)).normalized; }
    }

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void AutoStart()
    {
        // Play also works from a new, unsaved default scene.
#if UNITY_6000_0_OR_NEWER
        if (!UnityEngine.Object.FindAnyObjectByType<Journey>())
#else
        if (UnityEngine.Object.FindObjectsOfType<Journey>().Length == 0)
#endif
            new GameObject("Journey").AddComponent<Journey>();
    }

    void Start()
    {
        saveFile = Path.GetFullPath(Path.Combine(Application.dataPath,"../Saves/journey.json"));
        view = Camera.main;
        if (!view) { view = new GameObject("Eyes").AddComponent<Camera>(); view.tag="MainCamera"; }
        if (!view.GetComponent<AudioListener>()) view.gameObject.AddComponent<AudioListener>();
        view.nearClipPlane=.055f; view.farClipPlane=190; view.clearFlags=CameraClearFlags.SolidColor;
#if UNITY_6000_0_OR_NEWER
        foreach (Light light in UnityEngine.Object.FindObjectsByType<Light>(FindObjectsSortMode.None)) light.enabled=false;
#else
        foreach (Light light in UnityEngine.Object.FindObjectsOfType<Light>()) light.enabled=false;
#endif
        sun=new GameObject("Sun").AddComponent<Light>(); sun.type=LightType.Directional;
        sun.shadows=LightShadows.Soft;
        player=new GameObject("Traveller").transform;
        motor=player.gameObject.AddComponent<CharacterController>();
        motor.height=1.72f; motor.center=Vector3.up*.87f; motor.radius=.31f; motor.stepOffset=.32f;
        body=Person(player,Vector3.zero,0x226870,true);
        staff=Stick(body,P(.45f,0,1),.045f,2,0x724020);
        InitSound(); InitUI(); LoadKeys();
        Load(); ready=true;
    }

    void Load()
    {
        try
        {
            if (File.Exists(saveFile))
            {
                Story incoming=JsonUtility.FromJson<Story>(File.ReadAllText(saveFile));
                if (incoming==null || !incoming.Valid()) throw new FormatException("存档中的章节或进度无效");
                story=incoming;
            }
        }
        catch (Exception e) { diskError="无法读取存档："+e.Message; }
        BuildWorld();
    }

    void Save()
    {
        if (mode==Mode.Explore && motor.enabled && motor.isGrounded)
        {
            story.x=pos.x; story.y=pos.y; story.z=pos.z; story.yaw=yaw; story.positioned=true;
        }
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(saveFile));
            string temp=saveFile+".tmp";
            File.WriteAllText(temp,JsonUtility.ToJson(story,true));
            if (File.Exists(saveFile)) File.Replace(temp,saveFile,null); else File.Move(temp,saveFile);
            diskError=null;
        }
        catch (Exception e) { diskError="无法写入存档："+e.Message; }
    }

    void Advance(Beat from)
    {
        int old=story.Region;
        if (!story.Advance(from)) return;
        SetMode(Mode.Explore);
        if (old!=story.Region) BuildWorld(); else Refresh();
        Save();
        if (beat==Beat.Credits) CursorState();
    }
    void Say(string text, float duration=4)
    {
        subtitle=text; subtitleUntil=clock+duration;
    }
    void Cut(string text,float seconds,Vector3 focus,Action done)
    {
        SetMode(Mode.Cut); cutLength=seconds; cutFocus=focus; afterCut=done; Say(text,seconds);
    }
    void SceneLine(string text,Vector3 focus,float seconds=4)
    {
        Beat from=beat; Cut(text,seconds,focus,delegate { Advance(from); });
    }
    void SetMode(Mode next)
    {
        mode=next; timer=progress=charge=0; charging=walking=false;
        if (mode!=Mode.Explore) { reading=false; focus=null; }
        CursorState();
    }
    void CursorState()
    {
        bool free=paused || beat==Beat.Credits || mode==Mode.Clean || mode==Mode.Build || mode==Mode.Dream;
        Cursor.lockState=free?CursorLockMode.None:CursorLockMode.Locked;
        Cursor.visible=free;
    }
    void Pause(bool value)
    {
        paused=value; confirmReset=false; charging=false; charge=0; editingKeys=false; waitingKey=-1;
        Time.timeScale=value?0:1; AudioListener.pause=value; CursorState();
    }
    void OnApplicationFocus(bool active) { if (ready && !active) Pause(true); }
    void OnDestroy()
    {
        Time.timeScale=1; AudioListener.pause=false; Cursor.lockState=CursorLockMode.None; Cursor.visible=true;
        ClearNav(); foreach (Material m in paints.Values) Destroy(m);
        ReleaseMedia();
    }
    void Update()
    {
        if (!ready) return;
        if (Down(KeyCode.Escape))
        {
            if (editingKeys) { editingKeys=false; waitingKey=-1; }
            else Pause(!paused);
            return;
        }
        if (paused || beat==Beat.Credits) return;
        dt=Time.deltaTime; clock+=dt; timer+=dt;
        cooldown-=dt; castCooldown-=dt;
        bool see=(mode==Mode.Explore || mode==Mode.Track) && !reading && (story.omen || (beat==Beat.Flock && AtOverlook())) && (Key(KeyCode.Space)||Input.GetMouseButton(1));
        omen=Mathf.MoveTowards(omen,see?1:0,dt/.6f);
        if (mode==Mode.Explore) Explore();
        else if (mode==Mode.Cut)
        {
            if (timer>=cutLength || (timer>.35f && Down(KeyCode.E)))
            {
                Action done=afterCut; afterCut=null; subtitleUntil=clock; SetMode(Mode.Explore); done();
            }
        }
        else Special();
        if (story.Region==1) TickFlock();
        TickWorld(); Animate(); CameraTick(false); UpdateSound();
    }
    void Explore()
    {
        if (beat==Beat.Wake)
        {
            if (input.sqrMagnitude>0) SceneLine("晨光已经穿过屋顶。我的书呢？",pos+Vector3.up,1.4f);
            return;
        }
        if (story.Region==4 && beat!=Beat.Scholar && Down(KeyCode.Tab))
        {
            reading=!reading; story.readBook=true; Tone(290,.12f);
        }
        Look();
        Vector3 dir=Quaternion.Euler(0,yaw,0)*input;
        walking=dir.sqrMagnitude>0;
        float speed=reading?1.2f:sprint?run:walk;
        if (walking)
        {
            player.rotation=Quaternion.Slerp(player.rotation,Quaternion.LookRotation(dir),1-Mathf.Exp(-15*dt));
            float old=gait; gait+=dt*speed*3.25f;
            if (Mathf.FloorToInt(old/Mathf.PI)!=Mathf.FloorToInt(gait/Mathf.PI)) StepSound();
        }
        vertical=motor.isGrounded?-2:Mathf.Max(-22,vertical-23*dt);
        motor.Move((dir*speed+Vector3.up*vertical)*dt);
        if (pos.y < -6) { story.positioned=false; BuildWorld(); return; }
        FindFocus();
        if (!reading && focus!=null && Down(KeyCode.E)) { focus.action(); return; }
        if (reading) return;
        if ((story.Stones || beat==Beat.Stones) && Down(KeyCode.Q))
        {
            if (beat==Beat.Steps && Range(steps)<2) { LostStones(); return; }
            if (castCooldown<=0) BeginCast(); else Say("让石头休息一会儿。",1.2f);
            return;
        }
        if (story.Staff) Whistle();
        else if (beat>=Beat.Stones && Down(KeyCode.F) && cooldown<=0)
        {
            Tone(1020,.46f,.16f,850); Say("它们不再属于我了。"); cooldown=2;
        }
        if (beat==Beat.Flock && AtOverlook() && !story.omen && omen>.97f)
        {
            story.omen=true; Save(); Say("风里有沙漠的味道。也许塔里法有人能解开这个梦。",5); Tone(880,1);
        }
        if (beat==Beat.Flock && story.Count==5 && story.omen) Advance(Beat.Flock);
    }
    void Look()
    {
        yaw+=mx*mouseSensitivity;
        pitch=Mathf.Clamp(pitch-my*mouseSensitivity,-65,70);
    }
    void CameraTick(bool snap)
    {
        if (mode==Mode.Flight) return;
        float blend=snap?1:1-Mathf.Exp(-6*dt);
        bool inside=(story.Region==1 || story.Epilogue) && pos.z<8;
        float fov=inside?50:60;
        arm=Mathf.Lerp(arm,inside?3.5f:6.5f,blend);
        Vector3 pivot=pos+Vector3.up*1.45f;
        Quaternion angle=Quaternion.Euler(pitch,yaw,0);
        float length=arm;
        if (mode==Mode.Cut)
        {
            pivot=Vector3.Lerp(pivot,cutFocus,.65f);
            angle=Quaternion.Euler(16+timer*2,yaw-timer*5,0);
            length=4+timer*.45f;
            if (beat==Beat.Dream) { pivot=P(0,15,9); angle=Quaternion.Euler(0,0,0); length=11; }
            if (beat==Beat.Dunes) { pivot=P(0,48,10); angle=Quaternion.Euler(-8,0,0); length=42; }
        }
        if (mode==Mode.Cast) { angle=Quaternion.Euler(35,yaw,0); pivot=castOrigin; length=2.5f; }
        if (mode==Mode.Track) { pivot=pos+Vector3.up*1.6f; length=0; }
        if (mode==Mode.Clean) fov=35;
        if (mode==Mode.Still) { length=1.4f; angle=Quaternion.Euler(3,yaw,0); }
        RaycastHit hit;
        Vector3 back=angle*Vector3.back;
        if (length>0 && mode!=Mode.Cast && Physics.SphereCast(pivot,.16f,back,out hit,length,Solid)) length=Mathf.Max(.15f,hit.distance-.05f);
        view.transform.SetPositionAndRotation(pivot+back*length,angle);
        view.fieldOfView=Mathf.Lerp(view.fieldOfView,fov,blend);
        body.gameObject.SetActive(length>.8f);
    }
    void Animate()
    {
        staff.gameObject.SetActive(story.Staff);
        staff.localRotation=Quaternion.Euler(charging?-35:0,0,-8);
        float swing=walking?Mathf.Sin(gait):0;
        leftFoot.localRotation=Quaternion.Euler(swing*32,0,0);
        rightFoot.localRotation=Quaternion.Euler(-swing*32,0,0);
        body.localPosition=Vector3.up*(.035f*Mathf.Abs(swing)+.01f*Mathf.Sin(clock*3));
        float bend=mode==Mode.Dig?26+22*Mathf.Sin(10*timer):mode==Mode.Breathe?charge*5:0;
        body.localRotation=Quaternion.Euler(bend,0,beat==Beat.Wake?80:0);
    }
}
