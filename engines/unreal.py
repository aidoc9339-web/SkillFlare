"""Execute with Unreal Editor Python after exporting the folder from SkillFlare."""
from pathlib import Path
import json
import unreal as ue

def build():
    root = Path(__file__).resolve().parent
    atlas = json.loads((root / 'atlas.json').read_text(encoding='utf8'))
    dest = '/Game/SkillFlare/' + ''.join(c if c.isascii() and c.isalnum() else '_' for c in root.name)
    assets = ue.EditorAssetLibrary
    if assets.does_directory_exist(dest):
        raise RuntimeError('Use a fresh export folder name: ' + dest)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    task = ue.AssetImportTask()
    task.filename = str(root / 'Effect.paper2dsprites')
    task.destination_path = dest
    task.automated = True
    task.save = True
    tools.import_asset_tasks([task])
    frames = []
    for f in atlas['frames']:
        name = 'SF_%03d' % f['index']
        sprite = assets.load_asset(dest + '/Frames/' + name)
        if not sprite:
            raise RuntimeError('Missing Paper2D frame ' + name)
        key = ue.PaperFlipbookKeyFrame()
        key.set_editor_property('sprite', sprite)
        key.set_editor_property('frame_run', 1)
        frames.append(key)
    book = tools.create_asset('Animation',dest,ue.PaperFlipbook,ue.PaperFlipbookFactory())
    book.set_editor_property('key_frames',frames)
    book.set_editor_property('frames_per_second',float(atlas['recipe']['fps']))
    if not assets.save_directory(dest,False,True):
        raise RuntimeError('Save failed')
    ue.log('SKILLFLARE_OK %d frames at %s fps' % (len(book.get_editor_property('key_frames')), book.get_editor_property('frames_per_second')))

build()
