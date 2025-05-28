document.addEventListener('DOMContentLoaded', function() {
    loadTeachers();
    
    async function loadTeachers() {
        try {
            const response = await fetch('/api/get_teachers');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const teachers = await response.json();
            
            const teachersGrid = document.getElementById('teachersGrid');
            teachersGrid.innerHTML = '';
            
            for (const [id, teacher] of Object.entries(teachers)) {
                const teacherCard = document.createElement('div');
                teacherCard.className = 'teacher-card fade-in';
                teacherCard.innerHTML = `
                    <img src="${teacher.image}" alt="${teacher.name}" class="teacher-image" onerror="this.src='data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22200%22%20height%3D%22200%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20fill%3D%22%237a00ff%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20font-size%3D%2220%22%20fill%3D%22%23ffffff%22%20text-anchor%3D%22middle%22%20dominant-baseline%3D%22middle%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E'">
                    <div class="teacher-info">
                        <h3>${teacher.name}</h3>
                        <p><strong>Позиция:</strong> ${teacher.position}</p>
                        <p><strong>Информация:</strong> ${teacher.info}</p>
                        <button class="delete-btn" data-id="${id}">Удалить</button>
                    </div>
                `;
                teachersGrid.appendChild(teacherCard);
            }

            document.querySelectorAll('.delete-btn').forEach(button => {
                button.addEventListener('click', async function() {
                    const teacherId = this.getAttribute('data-id');
                    if (confirm('Are you sure you want to delete this teacher?')) {
                        try {
                            const response = await fetch('/api/delete_teacher', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ teacher_id: teacherId })
                            });
                            
                            const result = await response.json();
                            if (result.status === 'success') {
                                loadTeachers(); 
                            } else {
                                alert('Failed to delete teacher');
                            }
                        } catch (error) {
                            console.error('Error deleting teacher:', error);
                            alert('Error deleting teacher. Please try again.');
                        }
                    }
                });
            });
        } catch (error) {
            console.error('Error loading teachers:', error);
            document.getElementById('teachersGrid').innerHTML = `
                <div class="error-message">
                    <p>Failed to load teachers. Please try again later.</p>
                </div>
            `;
        }
    }
});
document.addEventListener('DOMContentLoaded', function() {
    const teachersGrid = document.getElementById('teachersGrid');
    
    // Создаем элементы управления прокруткой
    const scrollControls = document.createElement('div');
    scrollControls.className = 'scroll-controls';
    
    const scrollLeftBtn = document.createElement('button');
    scrollLeftBtn.className = 'scroll-btn';
    scrollLeftBtn.innerHTML = '←';
    scrollLeftBtn.addEventListener('click', () => {
        teachersGrid.scrollBy({ left: -250, behavior: 'smooth' });
    });
    
    const scrollRightBtn = document.createElement('button');
    scrollRightBtn.className = 'scroll-btn';
    scrollRightBtn.innerHTML = '→';
    scrollRightBtn.addEventListener('click', () => {
        teachersGrid.scrollBy({ left: 250, behavior: 'smooth' });
    });
    
    scrollControls.appendChild(scrollLeftBtn);
    scrollControls.appendChild(scrollRightBtn);
    
    
    const scrollIndicator = document.createElement('div');
    scrollIndicator.className = 'scroll-indicator';
    
    const scrollProgress = document.createElement('div');
    scrollProgress.className = 'scroll-progress';
    scrollIndicator.appendChild(scrollProgress);
    
    teachersGrid.parentNode.insertBefore(scrollIndicator, teachersGrid.nextSibling);
    teachersGrid.parentNode.insertBefore(scrollControls, scrollIndicator.nextSibling);
    
   
    teachersGrid.addEventListener('scroll', () => {
        const scrollPercentage = (teachersGrid.scrollLeft / (teachersGrid.scrollWidth - teachersGrid.clientWidth)) * 100;
        scrollProgress.style.width = `${scrollPercentage}%`;
    });
    

    const cards = document.querySelectorAll('.teacher-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        setTimeout(() => {
            card.style.animation = index % 2 === 0 ? 'slideInFromRight 0.5s ease-out forwards' : 'slideInFromLeft 0.5s ease-out forwards';
        }, index * 100);
    });
});