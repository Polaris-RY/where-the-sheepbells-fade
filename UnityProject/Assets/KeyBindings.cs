using System;
using System.IO;
using UnityEngine;

public partial class Journey
{
    readonly KeyCode[] defaults={KeyCode.W,KeyCode.A,KeyCode.S,KeyCode.D,KeyCode.LeftShift,KeyCode.E,
        KeyCode.F,KeyCode.Space,KeyCode.Q,KeyCode.Tab,KeyCode.H};
    readonly string[] names={"前进","左移","后退","右移","奔跑 / 冲刺","交互 / 确认","口哨","预兆 / 呼吸","宝石","书本","方向提示"};
    readonly string[] symbols={"W","A","S","D","Shift","E","F","空格","Q","Tab","H"};
    KeyCode[] bindings;
    bool editingKeys,customKeys;
    int waitingKey=-1;
    string keyFile;
    KeyCode Bind(KeyCode key)
    {
        int i=Array.IndexOf(defaults,key);
        return i>=0?bindings[i]:key;
    }
    string KeyName(int i) { return bindings[i]==defaults[i]?symbols[i]:bindings[i].ToString(); }
    string KeyLabels(string text)
    {
        if (!customKeys) return text;
        // Two passes also handle swapped keys (e.g. E <-> F).
        for(int i=0;i<symbols.Length;i++) if (defaults[i]!=bindings[i]) text=text.Replace(symbols[i],((char)(0xe000+i)).ToString());
        for(int i=0;i<symbols.Length;i++) if (defaults[i]!=bindings[i]) text=text.Replace(((char)(0xe000+i)).ToString(),KeyName(i));
        return text;
    }
    void LoadKeys()
    {
        keyFile=Path.Combine(Path.GetDirectoryName(saveFile),"keys.txt");
        bindings=(KeyCode[])defaults.Clone();
        try
        {
            if (!File.Exists(keyFile)) return;
            string[] lines=File.ReadAllLines(keyFile);
            if (lines.Length!=defaults.Length) return;
            KeyCode[] proposed=new KeyCode[lines.Length];
            for(int i=0;i<lines.Length;i++)
            {
                KeyCode k;
                if (!Enum.TryParse(lines[i],out k) || !Allowed(k) || Array.IndexOf(proposed,k)>=0) return;
                proposed[i]=k;
            }
            bindings=proposed; customKeys=true;
        }
        catch(IOException) { diskError="未能读取键位设置，使用默认值。"; }
    }
    bool Allowed(KeyCode key)
    {
        return (key>=KeyCode.A && key<=KeyCode.Z) || (key>=KeyCode.UpArrow && key<=KeyCode.LeftArrow)
            || key==KeyCode.Tab || key==KeyCode.Space || key==KeyCode.LeftShift || key==KeyCode.LeftControl;
    }
    void SaveKeys()
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(keyFile));
            File.WriteAllLines(keyFile,Array.ConvertAll(bindings,k=>k.ToString()));
        }
        catch(Exception e) { diskError="无法保存键位："+e.Message; }
    }
    void KeyMenu()
    {
        Caption("键位设置",.12f,31);
        Caption("点击操作后按字母、方向键、左 Shift、左 Ctrl、空格或 Tab，冲突时交换键位。",.22f,17);
        for(int i=0;i<defaults.Length;i++)
            if (Button(names[i]+"    ·    "+(waitingKey==i?"按下新键":KeyName(i)),w*(i%2==0?.36f:.64f),h*(.32f+.08f*(i/2)))) waitingKey=i;
        Event ev=Event.current;
        if (waitingKey>=0 && ev.type==EventType.KeyDown && Allowed(ev.keyCode))
        {
            int other=Array.IndexOf(bindings,ev.keyCode);
            if (other>=0) bindings[other]=bindings[waitingKey];
            bindings[waitingKey]=ev.keyCode; waitingKey=-1; customKeys=true; SaveKeys(); ev.Use();
        }
        if (Button("恢复默认",w*.64f,h*.72f)) { bindings=(KeyCode[])defaults.Clone(); customKeys=false; waitingKey=-1; SaveKeys(); }
        if (Button("返回",w*.5f,h*.85f)) { editingKeys=false; waitingKey=-1; }
    }
}
