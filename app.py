from flask import Flask, render_template, request, jsonify
from models import ExperimentCalculator, ProjectManager
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Initialize components
calculator = ExperimentCalculator()
project_manager = ProjectManager()

@app.route('/')
def index():
    """Main application page"""
    return render_template('index.html')

@app.route('/api/calculate', methods=['POST'])
def calculate_experiment():
    """Calculate experiment parameters"""
    try:
        data = request.get_json()
        
        droplet_size_pl = float(data.get('droplet_size_pl', 5.0))
        e_coli_residence = float(data.get('e_coli_residence', 0.3))
        bead_residence = float(data.get('bead_residence', 0.3))
        target_e_coli_count = float(data.get('target_e_coli_count', 1000))
        
        # Validate inputs
        if droplet_size_pl <= 0 or e_coli_residence < 0 or bead_residence < 0 or target_e_coli_count <= 0:
            return jsonify({'error': 'Invalid input parameters'}), 400
        
        # Calculate experiment parameters
        result = calculator.calculate_experiment_parameters(
            droplet_size_pl, e_coli_residence, bead_residence, target_e_coli_count
        )
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/projects', methods=['GET'])
def list_projects():
    """List all saved projects"""
    try:
        projects = project_manager.list_projects()
        return jsonify(projects)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/projects', methods=['POST'])
def save_project():
    """Save a new project"""
    try:
        data = request.get_json()
        project_name = data.get('name', 'Untitled Project')
        experiment_data = data.get('experiment_data', {})
        
        if not project_name:
            return jsonify({'error': 'Project name is required'}), 400
        
        filename = project_manager.save_project(project_name, experiment_data)
        
        return jsonify({
            'success': True,
            'filename': filename,
            'message': f'Project "{project_name}" saved successfully'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/projects/<filename>', methods=['GET'])
def load_project(filename):
    """Load a specific project"""
    try:
        project_data = project_manager.load_project(filename)
        return jsonify(project_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/projects/<filename>', methods=['DELETE'])
def delete_project(filename):
    """Delete a project"""
    try:
        filepath = os.path.join(project_manager.data_dir, filename)
        if os.path.exists(filepath):
            os.remove(filepath)
            return jsonify({'success': True, 'message': 'Project deleted successfully'})
        else:
            return jsonify({'error': 'Project not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
