# Engine imports · 엔진 가져오기

Run `node cli.mjs render mythic.json Aurora` from the repository root. Use a fresh alphanumeric output directory for each animation. Only run scripts from a source you trust. Studio's PNG download alone does not include these descriptors. Reattach any imported base PNG separately or replace the exported sheet.png with Studio's PNG Sheet rendered from the same settings.

## Unity 6

1. 프로젝트의 Assets/Editor에 SkillFlareImporter.cs를 한 번 복사하세요.
2. Aurora 폴더의 sheet.png와 atlas.json을 Assets 아래 한 폴더에 넣습니다.
3. Project 창에서 atlas.json을 선택한 뒤 **Assets → SkillFlare → Create Animation**을 누릅니다.
4. 생성된 SkillFlare.anim을 SpriteRenderer가 있는 오브젝트의 Animator에 연결합니다.

Copy SkillFlareImporter.cs to Assets/Editor once. Select atlas.json beside sheet.png under Assets and use the menu above. The generated clip holds the texture and sprites as sub-assets. The importer converts top-left atlas coordinates to Unity's bottom-left origin. Reimporting creates a new clip.

## Godot 4

sheet.png와 Effect.tres를 같은 폴더에 복사하고 가져오기가 끝나면 AnimatedSprite2D의 Sprite Frames에 Effect.tres를 지정합니다. default 애니메이션을 선택합니다.

Copy both files into the same project directory. Assign Effect.tres to AnimatedSprite2D → Sprite Frames. Keep the PNG beside the resource.

## Unreal Engine 5 · Paper2D

**Paper2D, Python Editor Script Plugin, Editor Scripting Utilities**를 활성화하고 에디터를 다시 여세요. 전체 에디터의 Python 스크립트 실행 메뉴에서 출력 폴더의 unreal.py를 실행하세요. 콘텐츠 브라우저의 SkillFlare/Aurora에 Animation 플립북과 프레임이 생성됩니다. 같은 폴더가 이미 있으면 중단됩니다.

Run the exported unreal.py from the **full Unreal Editor** with the above plugins enabled. Keep the export folder outside Content. Use a new simple ASCII folder name. Find the saved PaperFlipbook under /Game/SkillFlare/Aurora. Paper2D's sheet importer expects Slate. Do not run this import with the headless Python commandlet. For automation use the full editor's -ExecutePythonScript option.

## Checks

The 32-frame example at 24 fps was imported in Unity 6000.6.12f1, Godot 4.7.1 and Unreal Engine 5.8. These are asset import checks, not gameplay tests.
