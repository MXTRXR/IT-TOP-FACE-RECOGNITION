document.addEventListener('DOMContentLoaded', function() {
    const addTeacherForm = document.getElementById('addTeacherForm');
    const teacherImageInput = document.getElementById('teacherImage');
    const imagePreview = document.getElementById('imagePreview');
    
    // Preview image when selected
    teacherImageInput.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            if (!file.type.match('image.*')) {
                alert('Please select an image file');
                this.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            }
            reader.readAsDataURL(file);
        }
    });
    
    addTeacherForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('teacherName').value.trim();
        const position = document.getElementById('teacherPosition').value.trim();
        const info = document.getElementById('teacherInfo').value.trim();
        const imageFile = teacherImageInput.files[0];
        
        if (!name || !position || !info || !imageFile) {
            alert('Please fill in all fields and upload an image');
            return;
        }
        
        
        if (imageFile.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            return;
        }
        
    
        const reader = new FileReader();
        reader.onload = async function(e) {
            const imageData = e.target.result;
            
            try {
               
                const submitBtn = addTeacherForm.querySelector('button[type="submit"]');
                submitBtn.disabled = true;
                submitBtn.textContent = 'Добавление...';
                
                const response = await fetch('/api/add_teacher', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: name,
                        position: position,
                        info: info,
                        image: imageData
                    })
                });
                
                const result = await response.json();
                if (result.teacher_id) {
                    alert('Teacher added successfully!');
                    window.location.href = '/dataset';
                } else {
                    alert('Error adding teacher. Please try again.');
                }
            } catch (error) {
                console.error('Error adding teacher:', error);
                alert('Error adding teacher. Please try again.');
            } finally {
                const submitBtn = addTeacherForm.querySelector('button[type="submit"]');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Добавить';
            }
        };
        reader.readAsDataURL(imageFile);
    });
});