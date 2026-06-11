import os
import shutil
import glob

def organize_project():
    target_dir = "./public/frames"
    os.makedirs(target_dir, exist_ok=True)
    
    # Find all frame files in current directory
    frames = glob.glob("ezgif-frame-*.jpg")
    if not frames:
        print("No ezgif-frame-*.jpg files found in root directory.")
        return
        
    print(f"Moving {len(frames)} frames to {target_dir}...")
    for frame in frames:
        shutil.move(frame, os.path.join(target_dir, frame))
        
    print("Project directory organized successfully!")

if __name__ == "__main__":
    organize_project()
