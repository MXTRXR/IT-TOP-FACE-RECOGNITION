from flask import Flask, render_template, request, jsonify, redirect, url_for
import os
from face_utils import FaceRecognition
import base64


app = Flask(__name__)
face_recognition = FaceRecognition()

@app.route('/')
def auth():
    return render_template('auth.html')

@app.route('/main')
def main():
    return render_template('main.html')

@app.route('/dataset')
def dataset():
    return render_template('dataset.html')

@app.route('/add')
def add():
    return render_template('add.html')

@app.route('/recognize')
def recognize():
    return render_template('recognize.html')

@app.route('/api/recognize', methods=['POST'])
def api_recognize():
    data = request.json
    image_data = data['image'].split(',')[1]
    teacher_info = face_recognition.recognize_face(image_data)
    return jsonify(teacher_info)

@app.route('/api/add_teacher', methods=['POST'])
def api_add_teacher():
    try:
        data = request.json
        name = data.get('name')
        position = data.get('position')
        info = data.get('info')
        image_data = data.get('image')
        
        if not all([name, position, info, image_data]):
            return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400
        
        teacher_id = face_recognition.add_teacher(name, position, info, image_data)
        if teacher_id:
            return jsonify({'status': 'success', 'teacher_id': teacher_id})
        else:
            return jsonify({'status': 'error', 'message': 'Failed to add teacher'}), 400
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/get_teachers', methods=['GET'])
def api_get_teachers():
    try:
        teachers = face_recognition.get_teachers()
        return jsonify(teachers)
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/delete_teacher', methods=['POST'])
def api_delete_teacher():
    try:
        data = request.json
        teacher_id = data.get('teacher_id')
        if not teacher_id:
            return jsonify({'status': 'error', 'message': 'Teacher ID is required'}), 400
        
        if face_recognition.delete_teacher(teacher_id):
            return jsonify({'status': 'success'})
        else:
            return jsonify({'status': 'error', 'message': 'Teacher not found'}), 404
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run()  