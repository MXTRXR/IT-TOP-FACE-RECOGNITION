import face_recognition
import numpy as np
import json
import os
from PIL import Image
import io
import base64
import uuid

class FaceRecognition:
    def __init__(self):
        self.teachers = {}
        self.images_dir = 'static/images/teachers'
        os.makedirs(self.images_dir, exist_ok=True)
        self.load_teachers()
    
    def load_teachers(self):
        if os.path.exists('teachers.json'):
            with open('teachers.json', 'r') as f:
                self.teachers = json.load(f)
    
    def save_teachers(self):
        with open('teachers.json', 'w') as f:
            json.dump(self.teachers, f, indent=4)
    
    def save_image(self, image_data):
        filename = f"{uuid.uuid4()}.jpg"
        filepath = os.path.join(self.images_dir, filename)
        
      
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        with open(filepath, 'wb') as f:
            f.write(base64.b64decode(image_data))
        
        return filename
    
    def add_teacher(self, name, position, info, image_data):
        try:
         
            image_filename = self.save_image(image_data)
            
            image_path = os.path.join(self.images_dir, image_filename)
            image = face_recognition.load_image_file(image_path)
            

            face_locations = face_recognition.face_locations(image)
            if len(face_locations) == 0:
                return None
            
            face_encoding = face_recognition.face_encodings(image, known_face_locations=face_locations)[0]
            
            teacher_id = str(len(self.teachers) + 1)
            
        
            self.teachers[teacher_id] = {
                'name': name,
                'position': position,
                'info': info,
                'encoding': face_encoding.tolist(),
                'image': image_filename 
            }
            
            self.save_teachers()
            return teacher_id
        except Exception as e:
            print(f"Error adding teacher: {e}")
            return None
    
    def recognize_face(self, image_data):
        try:
            temp_image_path = os.path.join(self.images_dir, 'temp_upload.jpg')
          
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            
            with open(temp_image_path, 'wb') as f:
                f.write(base64.b64decode(image_data))
            
            unknown_image = face_recognition.load_image_file(temp_image_path)
            
            face_locations = face_recognition.face_locations(unknown_image)
            if len(face_locations) == 0:
                return {'status': 'no_face'}
            
            face_encoding = face_recognition.face_encodings(unknown_image, known_face_locations=face_locations)[0]
            
            for teacher_id, teacher_data in self.teachers.items():
                known_encoding = np.array(teacher_data['encoding'])
                matches = face_recognition.compare_faces([known_encoding], face_encoding, tolerance=0.6)
                
                if matches[0]:
                    return {
                        'status': 'found',
                        'teacher': {
                            'id': teacher_id,
                            'name': teacher_data['name'],
                            'position': teacher_data['position'],
                            'info': teacher_data['info'],
                            'image': f"/static/images/teachers/{teacher_data['image']}"  
                        }
                    }
            
            return {'status': 'not_found'}
        except Exception as e:
            print(f"Error recognizing face: {e}")
            return {'status': 'error'}
        finally:
            if os.path.exists(temp_image_path):
                os.remove(temp_image_path)
    
    def get_teachers(self):
        teachers_data = {}
        for teacher_id, teacher in self.teachers.items():
            teachers_data[teacher_id] = {
                'name': teacher['name'],
                'position': teacher['position'],
                'info': teacher['info'],
                'image': f"/static/images/teachers/{teacher['image']}"
            }
        return teachers_data
    
    def delete_teacher(self, teacher_id):
        if teacher_id in self.teachers:
            try:
                image_path = os.path.join(self.images_dir, self.teachers[teacher_id]['image'])
                if os.path.exists(image_path):
                    os.remove(image_path)
                
                del self.teachers[teacher_id]
                self.save_teachers()
                return True
            except Exception as e:
                print(f"Error deleting teacher: {e}")
                return False
        return False