import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

// Set up scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f0f0);

// Set up camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / 400, 0.1, 1000);
camera.position.set(0, 5, 10);

// Set up renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(480, 320);
// El renderer se añadirá dinámicamente al abrir el modal

// Add ambient light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Add directional light
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

// Add ground plane
const groundGeometry = new THREE.PlaneGeometry(20, 20);
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x88aa88 });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Model loaders
const gltfLoader = new GLTFLoader();
const objLoader = new OBJLoader();
const mtlLoader = new MTLLoader();
const fbxLoader = new FBXLoader();

// House variable
let house;

// Model loading function
function loadModel(style, size, price) {
    // Remove old house if exists
    if (house) scene.remove(house);
    
    let modelPath = '';
    let scale = 0.5;
    let yPosition = 0;
    
    // Mostrar solo los modelos según el precio (todos OBJ)
    if (price === 'rich') {
        // Bamboo House = rich
        modelPath = 'public/models/Bambo_House.obj';
    } else if (price === 'mid') {
        // building_04 = mid
        modelPath = 'public/models/building_04.obj';
    } else if (price === 'poor') {
        // cottage_obj = poor
        modelPath = 'public/models/Building_dnt_V02.obj';
    } else {
        // Si no es ninguno de los precios, no mostrar nada
        if (house) {
            scene.remove(house);
            house = null;
        }
        return;
    }
    if (price === 'rich' || price === 'mid') {
        scale = 0.6;
    } else if (price === 'poor') {
        scale = 0.45;
        console.log('Intentando cargar modelo poor:', modelPath);
    }
    yPosition = 0;
    // Si existe un archivo .mtl para el modelo, cargarlo
    let mtlPath = '';
    if (price === 'rich') {
        mtlPath = 'public/models/Bambo_House.mtl';
    } else if (price === 'mid') {
        mtlPath = 'public/models/building_04.mtl';
    } else if (price === 'poor') {
        mtlPath = 'public/models/Building_dnt_V02.mtl';
    }
    if (mtlPath) {
        mtlLoader.load(mtlPath, function(materials) {
            materials.preload();
            objLoader.setMaterials(materials);
            objLoader.load(modelPath, function(object) {
                house = object;
                house.scale.set(scale, scale, scale);
                house.position.y = yPosition;
                scene.add(house);
            }, undefined, function(error) {
                console.error('Error loading model:', error);
                if (price === 'poor') {
                    alert('Error cargando el modelo "pobre": ' + error);
                }
            });
        }, undefined, function(error) {
            console.error('Error loading materials:', error);
            if (price === 'poor') {
                alert('Error cargando materiales para el modelo "pobre": ' + error);
            }
        });
    } else {
        objLoader.load(modelPath, function(object) {
            house = object;
            house.scale.set(scale, scale, scale);
            house.position.y = yPosition;
            house.traverse(function(child) {
                if (child.isMesh && child.material && child.material.color) {
                    child.material.color.set(document.getElementById('color').value);
                }
            });
            scene.add(house);
        }, undefined, function(error) {
            console.error('Error loading model:', error);
            if (price === 'poor') {
                alert('Error cargando el modelo "pobre": ' + error);
            }
        });
    }
}

// Set up controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    renderer.setSize(480, 320);
    camera.aspect = 480 / 320;
    camera.updateProjectionMatrix();
});

// Modal logic
const modal3D = document.getElementById('modal3D');
const closeModal3D = document.getElementById('closeModal3D');
const housePreview = document.getElementById('housePreview');
let rendererAppended = false;

function openModal3D() {
    modal3D.classList.remove('hidden');
    if (!rendererAppended) {
        housePreview.appendChild(renderer.domElement);
        rendererAppended = true;
    }
}

function closeModal() {
    modal3D.classList.add('hidden');
}

closeModal3D.addEventListener('click', closeModal);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// Generate button event
document.getElementById('generateHouse').addEventListener('click', () => {
    let priceValue = document.getElementById('price') ? document.getElementById('price').value : '1';
    let price = 'mid';
    if (priceValue === '0') price = 'poor';
    else if (priceValue === '1') price = 'mid';
    else if (priceValue === '2') price = 'rich';
    loadModel('', '', price);
    openModal3D();
});

animate();