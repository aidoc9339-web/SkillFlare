// Copy once into Assets/Editor. Select the exported atlas.json in the Project view.
using UnityEngine;
using UnityEditor;
using System.IO;
using System;
public static class SkillFlareImporter
{
    [Serializable] class Atlas { public Frame[] frames; public Settings recipe; }
    [Serializable] class Frame { public int x,y,w,h; }
    [Serializable] class Settings { public int fps; }

    [MenuItem("Assets/SkillFlare/Create Animation")]
    public static void Selected() => Import(AssetDatabase.GetAssetPath(Selection.activeObject));

    public static string Import(string file)
    {
        if (!file.StartsWith("Assets/") || Path.GetFileName(file)!="atlas.json")
            throw new ArgumentException("Select the exported atlas.json under Assets.");
        var a=JsonUtility.FromJson<Atlas>(File.ReadAllText(file));
        var dir=Path.GetDirectoryName(file).Replace('\\','/');
        if (a.frames.Length<1 || a.frames.Length>48 || a.recipe.fps<1) throw new InvalidDataException();
        var texture=new Texture2D(2,2,TextureFormat.RGBA32,false);
        if (!texture.LoadImage(File.ReadAllBytes(dir+"/sheet.png"))) throw new InvalidDataException("Invalid sheet.png");
        texture.name="SkillFlare Atlas";
        texture.filterMode=FilterMode.Point;
        texture.wrapMode=TextureWrapMode.Clamp;
        var clip=new AnimationClip {frameRate=a.recipe.fps};
        var keys=new ObjectReferenceKeyframe[a.frames.Length];
        for(int i=0;i<keys.Length;i++)
        {
            var f=a.frames[i];
            var rect=new Rect(f.x, texture.height-f.y-f.h, f.w, f.h);
            var sprite=Sprite.Create(texture,rect,new Vector2(.5f,.5f),100,0,SpriteMeshType.FullRect);
            sprite.name="SF_"+i.ToString("D3");
            keys[i]=new ObjectReferenceKeyframe { time=i/clip.frameRate, value=sprite };
        }
        var dest=AssetDatabase.GenerateUniqueAssetPath(dir+"/SkillFlare.anim");
        AssetDatabase.CreateAsset(clip,dest);
        AssetDatabase.AddObjectToAsset(texture,clip);
        foreach(var key in keys) AssetDatabase.AddObjectToAsset(key.value,clip);
        var binding=EditorCurveBinding.PPtrCurve("",typeof(SpriteRenderer),"m_Sprite");
        AnimationUtility.SetObjectReferenceCurve(clip,binding,keys);
        var settings=AnimationUtility.GetAnimationClipSettings(clip);
        settings.loopTime=true;
        settings.stopTime=keys.Length/clip.frameRate;
        AnimationUtility.SetAnimationClipSettings(clip,settings);
        AssetDatabase.SaveAssets();
        AssetDatabase.ImportAsset(dest);
        return dest;
    }
}
