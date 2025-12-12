// script.js

const form = document.getElementById('bmiForm');
const resultDiv = document.getElementById('result');
const historyList = document.getElementById('historyList');
const submitButton = document.getElementById('submitButton');
const editIdInput = document.getElementById('editId');
const weightInput = document.getElementById('weight');
const heightInput = document.getElementById('height');

// 1. R (Read): Dapatkan data awal dari Local Storage
let historyData = JSON.parse(localStorage.getItem('bmiHistory')) || [];

// Fungsi untuk menyimpan data ke Local Storage
const saveHistory = () => {
    localStorage.setItem('bmiHistory', JSON.stringify(historyData));
};

// Fungsi utama: Hitung BMI dan kategori
const calculateBMI = (weight, heightCm) => {
    const heightM = heightCm / 100;
    const bmi = weight / (heightM * heightM);
    return bmi.toFixed(2);
};
const getCategory = (bmi) => {
    if (bmi < 18.5) return 'Kurus';
    if (bmi >= 18.5 && bmi <= 24.9) return 'Normal';
    if (bmi >= 25 && bmi <= 29.9) return 'Kelebihan Berat Badan';
    return 'Obesitas';
};

// 2. Render Daftar Riwayat (diperbarui untuk tombol Edit)
const renderHistory = () => {
    historyList.innerHTML = '';
    
    historyData.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>Berat: ${item.weight} kg, Tinggi: ${item.heightCm} cm</span>
            <strong>BMI: ${item.bmi} (${item.category})</strong>
            <div>
                <button class="edit-btn" data-id="${item.id}">Edit</button> 
                <button class="delete-btn" data-id="${item.id}">Hapus</button>
            </div>
        `;
        historyList.appendChild(li);
    });
    
    // Tambahkan event listener untuk tombol aksi
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', deleteItem); // D (Delete)
    });
    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', loadItemForEdit); // U (Update)
    });

    // Reset mode form
    submitButton.textContent = 'Hitung BMI';
    editIdInput.value = '';
};

// 3. C (Create) dan U (Update) - Menangani Submit Form
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const weight = parseFloat(weightInput.value);
    const heightCm = parseFloat(heightInput.value);
    const idToUpdate = editIdInput.value;

    // ... (validasi) ...

    const bmi = calculateBMI(weight, heightCm);
    const category = getCategory(bmi);
    
    resultDiv.innerHTML = `<p>BMI Anda: <strong>${bmi}</strong> (${category})</p>`;

    const newItem = { weight, heightCm, bmi, category, id: idToUpdate ? parseInt(idToUpdate) : Date.now() };

    if (idToUpdate) {
        // Logika UPDATE: Cari item berdasarkan ID dan Timpa
        const index = historyData.findIndex(item => item.id == idToUpdate);
        if (index !== -1) {
            historyData[index] = newItem; // Timpa data lama
        }
    } else {
        // Logika CREATE: Tambahkan item baru
        historyData.unshift(newItem); 
    }

    saveHistory(); 
    renderHistory();
    form.reset();
});

// 4. U (Update): Fungsi Memuat Data ke Form
const loadItemForEdit = (e) => {
    const id = parseInt(e.target.dataset.id);
    const itemToEdit = historyData.find(item => item.id === id);

    if (itemToEdit) {
        // Isi form dengan data yang akan diedit
        weightInput.value = itemToEdit.weight;
        heightInput.value = itemToEdit.heightCm;
        
        // Simpan ID yang sedang diedit (mode edit ON)
        editIdInput.value = itemToEdit.id;
        
        // Ubah teks tombol submit
        submitButton.textContent = 'Simpan Perubahan';
        
        // Gulir ke atas form
        form.scrollIntoView({ behavior: 'smooth' });
    }
};

// 5. D (Delete): Menangani Penghapusan Item
const deleteItem = (e) => {
    const idToDelete = parseInt(e.target.dataset.id);
    const isConfirmed = window.confirm("Yakin hapus data ini?");

    if (isConfirmed) {
        historyData = historyData.filter(item => item.id !== idToDelete);
        saveHistory();
        renderHistory();
    }
};


// 6. Inisialisasi: Render saat halaman dimuat
document.addEventListener('DOMContentLoaded', renderHistory);