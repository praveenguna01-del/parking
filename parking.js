const RETAIL_RATES = { 'Car': 50, 'Bike': 20, 'Van': 80 };

// Categorized Real High-Quality Vehicle Images
const vehicleImages = {
    'Car': [
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=300&auto=format&fit=crop&q=60", 
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=300&auto=format&fit=crop&q=60", 
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=300&auto=format&fit=crop&q=60", 
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&auto=format&fit=crop"
    ],
    'Bike': [
        "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=300&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=300&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=300&auto=format&fit=crop&q=60"
    ],
    'Van': [
        "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=300&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?w=300&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=300&auto=format&fit=crop&q=60"
    ]
};

let currentFilters = { floor: 'All', category: 'All', status: 'All' };
let currentUser = JSON.parse(localStorage.getItem('pe_user_v9')) || null;
let photoCaptured = false;
let activeCheckoutSlotId = null;

// Data Storage Engine (v9)
let slotsData = JSON.parse(localStorage.getItem('pe_slots_v9')) || generateSlots();
let historyData = JSON.parse(localStorage.getItem('pe_history_v9')) || [];

function generateSlots() {
    let slots = [];
    
    for (let f = 1; f <= 2; f++) {
        for (let i = 1; i <= 30; i++) {
            let id = `F${f}-S${i < 10 ? '0'+i : i}`;
            let stat = 'available';
            let vehicle = null, model = null, category = null, carImg = null;
            let customer = null, phone = null, entryTime = null;

            // Floor 1: Set EXACTLY 8 Occupied Slots (Mix of Car, Bike, Van)
            if (f === 1 && i <= 8) {
                stat = 'occupied';
                if (i <= 4) {
                    category = 'Car';
                    model = 'Honda City';
                    vehicle = `TN 38 CC ${1000 + i}`;
                    carImg = vehicleImages['Car'][i % vehicleImages['Car'].length];
                    // Simulate entered 1 day and 3 hours ago
                    entryTime = Date.now() - (27 * 3600 * 1000); 
                } else if (i <= 6) {
                    category = 'Bike';
                    model = 'Royal Enfield Hunter';
                    vehicle = `TN 38 BK ${2000 + i}`;
                    carImg = vehicleImages['Bike'][i % vehicleImages['Bike'].length];
                    // Simulate entered 4 hours ago
                    entryTime = Date.now() - (4 * 3600 * 1000 + 1800000); 
                } else {
                    category = 'Van';
                    model = 'Force Traveller';
                    vehicle = `TN 38 VN ${3000 + i}`;
                    carImg = vehicleImages['Van'][i % vehicleImages['Van'].length];
                    // Simulate entered 2 days ago
                    entryTime = Date.now() - (49 * 3600 * 1000); 
                }
                customer = `Customer ${i}`;
                phone = `987654321${i}`;
            }
            // Floor 2: Set EXACTLY 10 Occupied Slots (Mix of Car, Bike, Van)
            else if (f === 2 && i <= 10) {
                stat = 'occupied';
                if (i <= 5) {
                    category = 'Car';
                    model = 'Hyundai Creta';
                    vehicle = `KA 01 HH ${5000 + i}`;
                    carImg = vehicleImages['Car'][i % vehicleImages['Car'].length];
                    entryTime = Date.now() - (15 * 3600 * 1000);
                } else if (i <= 8) {
                    category = 'Bike';
                    model = 'Yamaha R15';
                    vehicle = `KA 01 MB ${6000 + i}`;
                    carImg = vehicleImages['Bike'][i % vehicleImages['Bike'].length];
                    entryTime = Date.now() - (6 * 3600 * 1000);
                } else {
                    category = 'Van';
                    model = 'Toyota HiAce';
                    vehicle = `KA 01 VN ${7000 + i}`;
                    carImg = vehicleImages['Van'][i % vehicleImages['Van'].length];
                    entryTime = Date.now() - (30 * 3600 * 1000);
                }
                customer = `Client ${i}`;
                phone = `912345678${i}`;
            }
            // Specific reserved & maintenance slots
            else if (f === 1 && i === 25) stat = 'maintenance';
            else if (f === 2 && i === 28) stat = 'reserved';

            slots.push({
                id: id, floor: `Floor ${f}`, status: stat, 
                vehicle: vehicle, model: model, category: category, carImage: carImg,
                customer: customer, phone: phone, entryTime: entryTime
            });
        }
    }
    return slots;
}

function saveData() {
    localStorage.setItem('pe_slots_v9', JSON.stringify(slotsData));
    localStorage.setItem('pe_history_v9', JSON.stringify(historyData));
    if(currentUser) {
        localStorage.setItem('pe_user_v9', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('pe_user_v9');
    }
}

function switchView(viewId) {
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-links .nav-item').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`view-${viewId}`).classList.add('active');
    if(document.getElementById(`nav-${viewId}`)) document.getElementById(`nav-${viewId}`).classList.add('active');
    refreshDashboard();
}

function toggleTheme() {
    const body = document.body;
    body.setAttribute('data-theme', body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    document.getElementById('themeToggleBtn').innerHTML = body.getAttribute('data-theme') === 'dark' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
}

function setFilter(type, value, btn) {
    currentFilters[type] = value;
    const parent = btn.parentElement;
    parent.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderSlotsGrid();
}

function refreshDashboard() {
    const total = slotsData.length;
    const occupied = slotsData.filter(s => s.status === 'occupied').length;
    const reserved = slotsData.filter(s => s.status === 'reserved').length;
    const maint = slotsData.filter(s => s.status === 'maintenance').length;
    const avail = total - occupied - reserved - maint;

    document.getElementById('statTotal').innerText = total;
    document.getElementById('statAvail').innerText = avail;
    document.getElementById('statOcc').innerText = occupied;
    document.getElementById('statRes').innerText = reserved;
    
    const rev = historyData.reduce((acc, curr) => acc + curr.feeAmount, 0);
    document.getElementById('statRev').innerText = `₹${rev}`;

    renderSlotsGrid();
    renderHistoryTable();
    updateAuthUI();
}

function getCategoryIcon(cat) {
    if(cat === 'Bike') return '<i class="fa-solid fa-motorcycle"></i>';
    if(cat === 'Van') return '<i class="fa-solid fa-van-shuttle"></i>';
    return '<i class="fa-solid fa-car"></i>';
}

// Precise Duration Calculation (Days, Hours, Minutes)
function formatDurationAndCalculateFee(entryMs, exitMs, category) {
    const diff = Math.max(0, exitMs - entryMs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    let durationText = "";
    if (days > 0) durationText += `${days} Day${days > 1 ? 's' : ''} `;
    if (hours > 0 || days > 0) durationText += `${hours} Hr${hours > 1 ? 's' : ''} `;
    durationText += `${minutes} Min${minutes !== 1 ? 's' : ''}`;

    // Minimum 1 hour charge, ceil to nearest billable hour
    const totalBillableHours = Math.max(1, Math.ceil(diff / (1000 * 60 * 60)));
    const rate = RETAIL_RATES[category] || 50;
    const fee = totalBillableHours * rate;

    return { durationText, totalBillableHours, fee, days, hours, minutes };
}

function renderSlotsGrid() {
    const term = (document.getElementById('searchMain') ? document.getElementById('searchMain').value.toLowerCase() : '');
    
    let filtered = slotsData.filter(s => {
        let matchFloor = currentFilters.floor === 'All' || s.floor === currentFilters.floor;
        let matchCategory = currentFilters.category === 'All' || s.category === currentFilters.category;
        let matchStatus = currentFilters.status === 'All' || s.status === currentFilters.status;
        let matchSearch = s.id.toLowerCase().includes(term) || (s.vehicle && s.vehicle.toLowerCase().includes(term)) || (s.model && s.model.toLowerCase().includes(term));
        return matchFloor && matchCategory && matchStatus && matchSearch;
    });

    const html = filtered.map(slot => {
        let inner = '';
        if(slot.status === 'available') {
            inner = `<div class="slot-icon-placeholder" style="color:var(--accent)"><i class="fa-solid fa-square-parking"></i></div><span class="badge-text" style="color:var(--accent)">🟢 Available</span>`;
        } else if (slot.status === 'maintenance') {
            inner = `<div class="slot-icon-placeholder"><i class="fa-solid fa-triangle-exclamation"></i></div><span class="badge-text" style="color:var(--maintenance)">🚧 Maintenance</span>`;
        } else if (slot.status === 'reserved') {
            inner = `<div class="slot-icon-placeholder" style="color:var(--reserved)"><i class="fa-solid fa-lock"></i></div><span class="badge-text" style="color:var(--reserved)">🟡 Reserved</span>`;
        } else {
            const elapsed = formatDurationAndCalculateFee(slot.entryTime, Date.now(), slot.category);
            
            let visual = slot.carImage 
                ? `<img src="${slot.carImage}" class="slot-vehicle-img" alt="${slot.category}">` 
                : `<div class="slot-icon-placeholder" style="color:var(--danger)">${getCategoryIcon(slot.category)}</div>`;

            inner = `
                ${visual}
                <span class="badge-text" style="color:var(--danger)">🔴 Occupied</span>
                <div style="font-size:0.82rem; font-weight:800; margin-top:2px;">${slot.vehicle}</div>
                <div style="font-size:0.65rem; color:var(--text-muted); font-weight: 600;">${slot.model} (${slot.category})</div>
                <div style="font-size:0.65rem; color:var(--warning); font-weight: 700; margin-top:2px;">⏱️ ${elapsed.durationText}</div>
            `;
        }
        return `<div class="slot-box ${slot.status}" onclick="handleSlotClick('${slot.id}')">
                    <h4>${slot.id}</h4>
                    <span style="font-size:0.6rem; color:var(--text-muted); display:block; margin-bottom: 2px;">${slot.floor}</span>
                    ${inner}
                </div>`;
    }).join('');

    const dashGrid = document.getElementById('dashboardSlotsGrid');
    const mapGrid = document.getElementById('fullSlotsGrid');
    if(dashGrid && document.getElementById('view-dashboard').classList.contains('active')) dashGrid.innerHTML = html;
    if(mapGrid && document.getElementById('view-slots').classList.contains('active')) mapGrid.innerHTML = html;
}

function updateVehicleCategoryPreview() {
    const cat = document.getElementById('vehicleCategory').value;
    if (photoCaptured) {
        simulatePhotoCapture(); // Re-pick photo matching category
    }
}

// Slot Click Interactions
function handleSlotClick(id) {
    const slot = slotsData.find(s => s.id === id);
    
    if(slot.status === 'available') {
        if(!currentUser) {
            alert("Please Login / Register before booking a parking slot.");
            return openAuthModal();
        }
        photoCaptured = false;
        
        // Reset Camera UI
        const camBtn = document.getElementById('cameraBtn');
        camBtn.innerHTML = `<i class="fa-solid fa-camera" style="font-size: 2.5rem; margin-bottom:0.5rem; display:block;"></i><span id="cameraText" style="font-weight:600;">Click to Capture Live Vehicle Image</span>`;
        camBtn.style.borderColor = 'var(--card-border)';
        camBtn.style.background = 'var(--bg-dark)';
        
        document.getElementById('bookingForm').reset();
        document.getElementById('selectedSlotId').value = id;
        document.getElementById('displaySlotName').value = `${id} (${slot.floor})`;
        document.getElementById('entryDateTimePreview').value = new Date().toLocaleString();
        
        if(currentUser.role === 'User') {
            document.getElementById('customerName').value = currentUser.name || '';
            document.getElementById('customerPhone').value = currentUser.phone || '';
        }
        
        document.getElementById('bookingModal').style.display = 'flex';
    } 
    else if (slot.status === 'occupied') {
        openExitBillingModal(id);
    }
    else if (slot.status === 'reserved') {
        showActionModal(id, "🟡 Reserved Slot", 
            `<button class="btn-primary" onclick="cancelReservation('${id}')">Cancel Reservation & Make Available</button>`
        );
    }
    else if (slot.status === 'maintenance') {
        if(currentUser && currentUser.role === 'Admin') {
            showActionModal(id, "🚧 Maintenance Mode", `<button class="btn-primary" style="background:var(--accent);" onclick="markAvailable('${id}')">Resolve Maintenance & Enable Slot</button>`);
        } else {
            alert("🚧 Slot under maintenance. Admin credentials required.");
        }
    }
}

function showActionModal(title, desc, buttonsHtml) {
    document.getElementById('actionTitle').innerText = title;
    document.getElementById('actionDesc').innerText = desc;
    document.getElementById('actionButtons').innerHTML = buttonsHtml;
    document.getElementById('actionModal').style.display = 'flex';
}

function simulatePhotoCapture() {
    photoCaptured = true;
    const btn = document.getElementById('cameraBtn');
    const cat = document.getElementById('vehicleCategory').value;
    const list = vehicleImages[cat] || vehicleImages['Car'];
    const randomImg = list[Math.floor(Math.random() * list.length)];
    
    btn.innerHTML = `
        <img src="${randomImg}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 0.5rem; border: 2px solid var(--accent);">
        <span style="color:var(--accent); font-weight:700;"><i class="fa-solid fa-check-circle"></i> Live ${cat} Image Verified</span>
    `;
    btn.style.borderColor = 'var(--accent)';
    btn.style.background = 'rgba(16,185,129,0.05)';
    btn.setAttribute('data-captured-src', randomImg);
}

function handleBookingSubmit(e) {
    e.preventDefault();
    if(!photoCaptured) return alert("Vehicle Photo Capture is mandatory for security verification at entry.");

    const plate = document.getElementById('vehiclePlate').value.toUpperCase();
    const isDuplicate = slotsData.some(s => s.status === 'occupied' && s.vehicle === plate);
    if(isDuplicate) return alert("Error: Vehicle with this plate number is already registered inside!");

    const id = document.getElementById('selectedSlotId').value.split(' ')[0];
    const cat = document.getElementById('vehicleCategory').value;
    const model = document.getElementById('vehicleModel').value;
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const capturedImgSrc = document.getElementById('cameraBtn').getAttribute('data-captured-src');

    const slot = slotsData.find(s => s.id === id);
    slot.status = 'occupied';
    slot.vehicle = plate;
    slot.model = model;
    slot.category = cat;
    slot.carImage = capturedImgSrc; 
    slot.customer = name;
    slot.phone = phone;
    slot.entryTime = Date.now(); // Current Exact Timestamp

    const ticketId = '#TKT-' + Math.floor(10000 + Math.random() * 90000);
    
    // Add initial active entry into history
    historyData.unshift({
        ticket: ticketId, plate: plate, model: model, category: cat, name: name, phone: phone,
        slot: id, entryTime: slot.entryTime, exitTime: null, durationText: 'Active Parking',
        feeAmount: 0, status: 'Active', image: capturedImgSrc
    });
    
    saveData();
    closeModal('bookingModal');
    
    // Entry Pass Details
    document.getElementById('tktId').innerText = ticketId;
    document.getElementById('tktPlate').innerText = plate;
    document.getElementById('tktModel').innerText = `${model} (${cat})`;
    document.getElementById('tktName').innerText = name;
    document.getElementById('tktSlot').innerText = id;
    document.getElementById('tktTime').innerText = new Date(slot.entryTime).toLocaleString();
    document.getElementById('tktRate').innerText = `₹${RETAIL_RATES[cat]} / Hour`;
    
    document.getElementById('receiptQrCode').src = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(ticketId)}`;
    document.getElementById('ticketModal').style.display = 'flex';
    
    refreshDashboard();
}

// Open Exit & Dynamic Billing Modal
function openExitBillingModal(slotId) {
    const slot = slotsData.find(s => s.id === slotId);
    activeCheckoutSlotId = slotId;

    const now = Date.now();
    const calc = formatDurationAndCalculateFee(slot.entryTime, now, slot.category);
    
    const historyItem = historyData.find(h => h.slot === slotId && h.status === 'Active') || { ticket: '#TKT-PRESET' };

    document.getElementById('billTicketId').innerText = historyItem.ticket;
    document.getElementById('billPlate').innerText = slot.vehicle;
    document.getElementById('billModel').innerText = `${slot.model} (${slot.category})`;
    document.getElementById('billCustomer').innerText = slot.customer || 'Valued Guest';
    document.getElementById('billEntryTime').innerText = new Date(slot.entryTime).toLocaleString();
    document.getElementById('billExitTime').innerText = new Date(now).toLocaleString();
    document.getElementById('billDuration').innerText = calc.durationText;
    document.getElementById('billTotalAmount').innerText = `₹${calc.fee} (@ ₹${RETAIL_RATES[slot.category]}/hr)`;
    document.getElementById('exitCarImage').src = slot.carImage || vehicleImages['Car'][0];

    // Store calculated info temporarily
    window.activeBillCalc = { ...calc, exitTime: now, ticket: historyItem.ticket };

    document.getElementById('exitBillModal').style.display = 'flex';
}

function finalizeExitCheckout() {
    if(!activeCheckoutSlotId) return;

    const slot = slotsData.find(s => s.id === activeCheckoutSlotId);
    const calc = window.activeBillCalc;

    // Update history record
    let h = historyData.find(x => x.slot === activeCheckoutSlotId && x.status === 'Active');
    if(!h) {
        h = {
            ticket: calc.ticket, plate: slot.vehicle, model: slot.model, category: slot.category,
            name: slot.customer, phone: slot.phone, slot: activeCheckoutSlotId,
            entryTime: slot.entryTime, image: slot.carImage
        };
        historyData.unshift(h);
    }

    h.exitTime = calc.exitTime;
    h.durationText = calc.durationText;
    h.feeAmount = calc.fee;
    h.status = 'Completed';

    // Free slot
    slot.status = 'available';
    slot.vehicle = null; slot.model = null; slot.category = null; 
    slot.carImage = null; slot.customer = null; slot.phone = null; 
    slot.entryTime = null;

    saveData();
    closeModal('exitBillModal');
    refreshDashboard();
    alert(`✅ Payment of ₹${calc.fee} processed successfully. Barrier opened for vehicle checkout!`);
}

function markAvailable(id) {
    const slot = slotsData.find(s => s.id === id);
    slot.status = 'available';
    slot.vehicle = null; slot.model = null; slot.category = null; 
    slot.carImage = null; slot.customer = null; slot.phone = null; slot.entryTime = null;
    saveData(); refreshDashboard();
    closeModal('actionModal');
}

function cancelReservation(id) { markAvailable(id); }

function renderHistoryTable() {
    const tbody = document.getElementById('historyTableBody');
    if(!tbody) return;

    tbody.innerHTML = historyData.map(h => {
        let badge = h.status === 'Active' ? 'var(--accent)' : 'var(--text-muted)';
        let exitText = h.exitTime ? new Date(h.exitTime).toLocaleString() : '---';
        let feeText = h.feeAmount > 0 ? `₹${h.feeAmount}` : 'Calculated at Exit';

        return `
        <tr>
            <td><strong>${h.ticket}</strong></td>
            <td>${h.plate}<br><small style="color:var(--text-muted)">${h.model || ''}</small></td>
            <td>${h.slot} <br><small style="color:var(--text-muted)">${h.category}</small></td>
            <td>${new Date(h.entryTime).toLocaleString()}</td>
            <td>${exitText}</td>
            <td style="font-weight:700; color:var(--warning);">${h.durationText}</td>
            <td style="font-weight:800;">${feeText}</td>
            <td><span style="color:${badge}; font-weight:800;">${h.status}</span></td>
            <td>${h.status === 'Active' ? `<button class="filter-tab" style="background:var(--danger); color:white;" onclick="openExitBillingModal('${h.slot}')">Exit & Bill</button>` : 'Closed'}</td>
        </tr>
    `}).join('');
}

function exportReportsCSV() {
    if(historyData.length === 0) return alert("No records to export.");
    let csv = "Ticket ID,Plate,Model,Category,Customer,Slot,Entry Date Time,Exit Date Time,Duration,Fee (INR),Status\n";
    historyData.forEach(h => {
        csv += `${h.ticket},${h.plate},${h.model || ''},${h.category},${h.name || ''},${h.slot},${new Date(h.entryTime).toLocaleString()},${h.exitTime ? new Date(h.exitTime).toLocaleString() : 'Active'},${h.durationText},${h.feeAmount},${h.status}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'ParkEase_Complete_Billing_Report.csv');
    a.click();
}

function resetSystemData() {
    if(prompt("Type 'RESET' to restore initial 8 and 10 occupied presets:") === 'RESET') {
        localStorage.removeItem('pe_slots_v9');
        localStorage.removeItem('pe_history_v9');
        slotsData = generateSlots();
        historyData = [];
        saveData(); refreshDashboard(); alert("System Reset Complete with fresh presets.");
    }
}

// ==========================================
// USER AUTH LOGIC
// ==========================================
function openAuthModal() { 
    document.getElementById('authModal').style.display = 'flex'; 
    document.getElementById('authStep1').style.display = 'block';
    document.getElementById('authStep2').style.display = 'none';
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function sendOTP() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();

    if (!name || !email || phone.length < 10) {
        alert("Please fill in your Name, Email, and a valid 10-digit Phone Number.");
        return;
    }

    window.tempUser = { name: name, email: email, phone: phone, role: 'User' };
    document.getElementById('authStep1').style.display = 'none';
    document.getElementById('authStep2').style.display = 'block';
    document.getElementById('otpMessage').innerText = `Secure OTP sent to +91 ${phone}.`;
    
    setTimeout(() => { alert(`🔔 SMS Alert: Your ParkEase OTP code is 123456`); }, 400);
}

function verifyOTP() {
    const otp = document.getElementById('verifyOtpInput').value.trim();
    if (otp === '123456') {
        currentUser = window.tempUser;
        saveData();
        closeModal('authModal');
        updateAuthUI();
        alert(`✅ Welcome back, ${currentUser.name}! Verified Successfully.`);
    } else {
        alert("❌ Invalid OTP. Please enter 123456 to login.");
    }
}

function backToStep1() {
    document.getElementById('authStep2').style.display = 'none';
    document.getElementById('authStep1').style.display = 'block';
}

// ==========================================
// ADMIN AUTH LOGIC
// ==========================================
function openAdminModal() { document.getElementById('adminModal').style.display = 'flex'; }

function verifyAdmin() {
    const user = document.getElementById('adminUser').value;
    const pass = document.getElementById('adminPass').value;
    
    if (user === 'admin' && pass === 'admin123') {
        currentUser = { name: "System Admin", role: "Admin" };
        saveData();
        closeModal('adminModal');
        updateAuthUI();
        alert("🔐 Administrator Login Successful!");
    } else {
        alert("❌ Invalid Admin Credentials.\nHint: Username: admin | Password: admin123");
    }
}

function updateAuthUI() {
    const btn = document.getElementById('authNavBtn');
    if(currentUser) {
        if(currentUser.role === 'Admin') {
            btn.innerHTML = `<i class="fa-solid fa-shield-halved"></i> Admin (Logout)`;
            btn.style.backgroundColor = 'var(--warning)';
            btn.style.color = '#0f172a';
        } else {
            const firstName = currentUser.name.split(' ')[0];
            btn.innerHTML = `<i class="fa-solid fa-user-check"></i> ${firstName} (Logout)`;
            btn.style.backgroundColor = 'var(--primary)';
            btn.style.color = 'white';
        }
        
        btn.onclick = () => { 
            if(confirm("Are you sure you want to logout?")) { 
                currentUser = null; 
                saveData(); 
                btn.style.backgroundColor = 'var(--primary)';
                btn.style.color = 'white';
                updateAuthUI(); 
            } 
        }
    } else {
        btn.innerHTML = "Login / Register";
        btn.style.backgroundColor = 'var(--primary)';
        btn.style.color = 'white';
        btn.onclick = openAuthModal;
    }
}

window.onload = refreshDashboard;