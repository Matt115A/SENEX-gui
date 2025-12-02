// Main application JavaScript
class ExperimentDesigner {
    constructor() {
        this.currentData = {
            droplet_size_pl: 5.0,
            e_coli_residence: 0.3,
            bead_residence: 0.3,
            target_e_coli_count: 1000
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateDropletVisual();
        this.setInitialSliderValues();
        this.calculateExperiment();
    }
    
    setupEventListeners() {
        // Slider event listeners
        document.getElementById('dropletSizeSlider').addEventListener('input', (e) => {
            this.currentData.droplet_size_pl = parseFloat(e.target.value);
            this.updateDropletSizeDisplay();
            this.updateDropletVisual();
            this.calculateExperiment();
        });
        
        document.getElementById('eColiResidenceSlider').addEventListener('input', (e) => {
            this.currentData.e_coli_residence = parseFloat(e.target.value);
            this.updateEColiResidenceDisplay();
            this.calculateExperiment();
        });
        
        document.getElementById('beadResidenceSlider').addEventListener('input', (e) => {
            this.currentData.bead_residence = parseFloat(e.target.value);
            this.updateBeadResidenceDisplay();
            this.calculateExperiment();
        });
        
        document.getElementById('targetCountSlider').addEventListener('input', (e) => {
            // Convert linear slider value (0-100) to logarithmic scale (100 to 100,000,000)
            const linearValue = parseInt(e.target.value);
            const minValue = 100;
            const maxValue = 100000000;
            const logMin = Math.log(minValue);
            const logMax = Math.log(maxValue);
            const logValue = logMin + (linearValue / 100) * (logMax - logMin);
            this.currentData.target_e_coli_count = Math.round(Math.exp(logValue));
            this.updateTargetCountDisplay();
            this.calculateExperiment();
        });
        
        // Project management buttons
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.showSaveModal();
        });
        
        document.getElementById('loadBtn').addEventListener('click', () => {
            this.showLoadModal();
        });
        
        // Modal event listeners
        document.getElementById('confirmSaveBtn').addEventListener('click', () => {
            this.saveProject();
        });
        
        // Close modal when clicking outside or on close button
        const modal = document.getElementById('projectModal');
        const closeBtn = document.querySelector('.close');
        
        closeBtn.addEventListener('click', () => {
            this.closeModal();
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }
    
    updateDropletSizeDisplay() {
        const value = this.currentData.droplet_size_pl;
        document.getElementById('dropletSizeValue').textContent = `${value.toFixed(1)} pL`;
    }
    
    updateEColiResidenceDisplay() {
        const value = this.currentData.e_coli_residence;
        document.getElementById('eColiResidenceValue').textContent = value.toFixed(1);
    }
    
    updateBeadResidenceDisplay() {
        const value = this.currentData.bead_residence;
        document.getElementById('beadResidenceValue').textContent = value.toFixed(1);
    }
    
    updateTargetCountDisplay() {
        const value = this.currentData.target_e_coli_count;
        document.getElementById('targetCountValue').textContent = value.toLocaleString();
    }
    
    updateDropletVisual() {
        const dropletVisual = document.getElementById('dropletVisual');
        const size = this.currentData.droplet_size_pl;
        
        // Scale the visual based on droplet size (1-20 pL range)
        const scale = Math.max(0.5, Math.min(2.0, size / 5.0));
        dropletVisual.style.transform = `scale(${scale})`;
        
        // Update color based on size
        const hue = 200 + (size - 1) * 8; // Blue to purple gradient
        dropletVisual.style.background = `linear-gradient(135deg, hsl(${hue}, 70%, 60%) 0%, hsl(${hue + 20}, 70%, 50%) 100%)`;
    }
    
    setInitialSliderValues() {
        // Set the target count slider to the correct position for 1000 (logarithmic scale)
        const targetCount = this.currentData.target_e_coli_count;
        const minValue = 100;
        const maxValue = 100000000;
        const logMin = Math.log(minValue);
        const logMax = Math.log(maxValue);
        const logValue = Math.log(targetCount);
        const linearValue = ((logValue - logMin) / (logMax - logMin)) * 100;
        
        document.getElementById('targetCountSlider').value = Math.round(linearValue);
    }
    
    async calculateExperiment() {
        try {
            // Show loading state
            this.setLoadingState(true);
            
            const response = await fetch('/api/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.currentData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            this.updateResults(result);
            
        } catch (error) {
            console.error('Calculation error:', error);
            this.showError('Failed to calculate experiment parameters. Please try again.');
        } finally {
            this.setLoadingState(false);
        }
    }
    
    updateResults(result) {
        // Update concentration displays
        document.getElementById('eColiConcentration').textContent = 
            `${result.e_coli_concentration_od.toExponential(3)} OD`;
        
        document.getElementById('beadConcentration').textContent = 
            `${result.bead_concentration_beads_per_ml.toExponential(3)} beads/mL`;
        
        // Show/hide bead concentration warning
        const beadWarning = document.getElementById('beadWarning');
        if (result.bead_concentration_feasible) {
            beadWarning.style.display = 'none';
        } else {
            beadWarning.style.display = 'flex';
        }
        
        // Update result cards with animations
        this.animateResultUpdate('totalVolume', `${result.total_volume_ml.toFixed(2)} mL`);
        this.animateResultUpdate('eColiVolume', `${result.e_coli_volume_ml.toFixed(2)} mL`);
        this.animateResultUpdate('beadVolume', `${result.bead_volume_ml.toFixed(2)} mL`);
        this.animateResultUpdate('totalDroplets', result.total_droplets.toLocaleString());
    }
    
    animateResultUpdate(elementId, newValue) {
        const element = document.getElementById(elementId);
        element.style.transform = 'scale(1.1)';
        element.style.color = '#ffd700';
        
        setTimeout(() => {
            element.textContent = newValue;
            element.style.transform = 'scale(1)';
            element.style.color = 'white';
        }, 150);
    }
    
    setLoadingState(loading) {
        const mainContent = document.querySelector('.main-content');
        if (loading) {
            mainContent.classList.add('loading');
        } else {
            mainContent.classList.remove('loading');
        }
    }
    
    showSaveModal() {
        const modal = document.getElementById('projectModal');
        const modalTitle = document.getElementById('modalTitle');
        const saveForm = document.getElementById('saveProjectForm');
        const loadList = document.getElementById('loadProjectList');
        
        modalTitle.textContent = 'Save Project';
        saveForm.style.display = 'block';
        loadList.style.display = 'none';
        
        // Clear previous project name
        document.getElementById('projectName').value = '';
        
        modal.style.display = 'block';
    }
    
    showLoadModal() {
        const modal = document.getElementById('projectModal');
        const modalTitle = document.getElementById('modalTitle');
        const saveForm = document.getElementById('saveProjectForm');
        const loadList = document.getElementById('loadProjectList');
        
        modalTitle.textContent = 'Load Project';
        saveForm.style.display = 'none';
        loadList.style.display = 'block';
        
        this.loadProjectList();
        modal.style.display = 'block';
    }
    
    closeModal() {
        document.getElementById('projectModal').style.display = 'none';
    }
    
    async saveProject() {
        const projectName = document.getElementById('projectName').value.trim();
        
        if (!projectName) {
            this.showError('Please enter a project name.');
            return;
        }
        
        try {
            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: projectName,
                    experiment_data: this.currentData
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            this.showSuccess(result.message);
            this.closeModal();
            
        } catch (error) {
            console.error('Save error:', error);
            this.showError('Failed to save project. Please try again.');
        }
    }
    
    async loadProjectList() {
        try {
            const response = await fetch('/api/projects');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const projects = await response.json();
            this.displayProjectList(projects);
            
        } catch (error) {
            console.error('Load projects error:', error);
            this.showError('Failed to load projects. Please try again.');
        }
    }
    
    displayProjectList(projects) {
        const projectList = document.getElementById('projectList');
        
        if (projects.length === 0) {
            projectList.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">No saved projects found.</p>';
            return;
        }
        
        projectList.innerHTML = projects.map(project => `
            <div class="project-item" data-filename="${project.filename}">
                <div>
                    <div class="project-name">${project.name}</div>
                    <div class="project-date">${this.formatDate(project.timestamp)}</div>
                </div>
                <div>
                    <button class="delete-btn" onclick="experimentDesigner.deleteProject('${project.filename}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add click listeners for loading projects
        projectList.querySelectorAll('.project-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-btn')) {
                    const filename = item.dataset.filename;
                    this.loadProject(filename);
                }
            });
        });
    }
    
    async loadProject(filename) {
        try {
            const response = await fetch(`/api/projects/${filename}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const projectData = await response.json();
            const experimentData = projectData.experiment_data;
            
            // Update current data and UI
            this.currentData = { ...experimentData };
            
            // Update sliders
            document.getElementById('dropletSizeSlider').value = this.currentData.droplet_size_pl;
            document.getElementById('eColiResidenceSlider').value = this.currentData.e_coli_residence;
            document.getElementById('beadResidenceSlider').value = this.currentData.bead_residence;
            document.getElementById('targetCountSlider').value = this.currentData.target_e_coli_count;
            
            // Update displays
            this.updateDropletSizeDisplay();
            this.updateEColiResidenceDisplay();
            this.updateBeadResidenceDisplay();
            this.updateTargetCountDisplay();
            this.updateDropletVisual();
            
            // Recalculate
            this.calculateExperiment();
            
            this.showSuccess(`Project "${projectData.name}" loaded successfully.`);
            this.closeModal();
            
        } catch (error) {
            console.error('Load project error:', error);
            this.showError('Failed to load project. Please try again.');
        }
    }
    
    async deleteProject(filename) {
        if (!confirm('Are you sure you want to delete this project?')) {
            return;
        }
        
        try {
            const response = await fetch(`/api/projects/${filename}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.showSuccess('Project deleted successfully.');
            this.loadProjectList(); // Refresh the list
            
        } catch (error) {
            console.error('Delete project error:', error);
            this.showError('Failed to delete project. Please try again.');
        }
    }
    
    formatDate(timestamp) {
        const date = new Date(timestamp.replace(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:$6'));
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }
    
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    showNotification(message, type) {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : '#f44336'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 400px;
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.experimentDesigner = new ExperimentDesigner();
});

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-content i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(style);
