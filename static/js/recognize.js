document.addEventListener('DOMContentLoaded', function() {
    const recognitionImageInput = document.getElementById('recognitionImage');
    const uploadBtn = document.getElementById('uploadBtn');
    const uploadArea = document.getElementById('uploadArea');
    const resultContainer = document.getElementById('resultContainer');
    
    recognitionImageInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadArea.innerHTML = `
                    <div class="preview-container">
                        <img src="${e.target.result}" alt="Preview" class="upload-preview">
                        <button id="processBtn" class="btn btn-primary glow-on-hover">Распознать</button>
                    </div>
                `;
                
                document.getElementById('processBtn').addEventListener('click', processImage);
            };
            reader.readAsDataURL(this.files[0]);
        }
    });
    
    async function processImage() {
        const imageFile = recognitionImageInput.files[0];
        if (!imageFile) {
            alert('Please select an image first');
            return;
        }
        
        try {
            const processBtn = document.getElementById('processBtn');
            processBtn.textContent = 'Обработка...';
            processBtn.disabled = true;
            
            const imageData = await readFileAsDataURL(imageFile);
            const response = await fetch('/api/recognize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: imageData
                })
            });
            
            const result = await response.json();
            displayResult(result);
            
        } catch (error) {
            console.error('Error recognizing face:', error);
            alert('Error recognizing face. Please try again.');
        } finally {
            const processBtn = document.getElementById('processBtn');
            if (processBtn) {
                processBtn.textContent = 'Распознать';
                processBtn.disabled = false;
            }
        }
    }
    
    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    
    function displayResult(result) {
        resultContainer.innerHTML = '';
        resultContainer.style.display = 'none';
        
        if (result.status === 'no_face') {
            resultContainer.innerHTML = `
                <div class="error-message">
                    <p>No face detected in the image. Please try another photo.</p>
                    <button onclick="resetUpload()" class="btn btn-secondary">Попробовать снова</button>
                </div>
            `;
        } else if (result.status === 'not_found') {
            resultContainer.innerHTML = `
                <div class="error-message">
                    <p>The person in the photo is not in our database.</p>
                    <button onclick="resetUpload()" class="btn btn-secondary">Попробовать снова</button>
                </div>
            `;
        } else if (result.status === 'found') {
            const teacher = result.teacher;
            resultContainer.innerHTML = `
                <div class="result-teacher fade-in">
                    <div class="result-image-container">
                        <img src="${teacher.image}" alt="${teacher.name}" class="result-image floating">
                    </div>
                    <div class="result-info">
                        <h3>${teacher.name}</h3>
                        <p><strong>Специальность:</strong> ${teacher.position}</p>
                        <p><strong>Информация:</strong> ${teacher.info}</p>
                        <button onclick="location.href='/main'" class="btn btn-primary">Вернуться в меню</button>
                    </div>
                </div>
            `;
        }
        
        resultContainer.style.display = 'block';
    }
    

    window.resetUpload = function() {
        recognitionImageInput.value = '';
        uploadArea.innerHTML = `
            <p>Upload a photo of the teacher</p>
            <input type="file" id="recognitionImage" accept="image/*">
        `;
        resultContainer.style.display = 'none';
    
        recognitionImageInput = document.getElementById('recognitionImage');
        recognitionImageInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    uploadArea.innerHTML = `
                        <div class="preview-container">
                            <img src="${e.target.result}" alt="Preview" class="upload-preview">
                            <button id="processBtn" class="btn btn-primary glow-on-hover">Распознать</button>
                        </div>
                    `;
                    document.getElementById('processBtn').addEventListener('click', processImage);
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    };
});