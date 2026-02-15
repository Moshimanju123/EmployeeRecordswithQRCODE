(function() {
    // Global variables for pagination
    let allEmployees = [];
    let filteredEmployees = [];
    let currentPage = 1;
    let itemsPerPage = 5;
    let currentSearchTerm = '';
    let employeeToDelete = null;
    let deleteModal = null;
  
    // Load employees on startup
    document.addEventListener("DOMContentLoaded", () => {
      loadEmployees();
      // deleteModal = new bootstrap.Modal(document.getElementById('deleteModal')); // COMMENTED OUT
    });
  
    function loadEmployees() {
      allEmployees = JSON.parse(localStorage.getItem("employees")) || [];
      
      // Ensure all employees have the new ID format if they don't already
      allEmployees = allEmployees.map((emp, index) => {
        if (!emp.id || !emp.id.startsWith('EM-')) {
          // Find the next available sequential number
          const nextNumber = getNextEmployeeNumber(allEmployees);
          emp.id = `EM-${nextNumber}`;
        }
        return emp;
      });
      
      // Save back to localStorage with updated IDs
      localStorage.setItem("employees", JSON.stringify(allEmployees));
      
      filteredEmployees = [...allEmployees];
      // updateTotalCount(); // COMMENTED OUT
      // applyFilterAndPagination(); // COMMENTED OUT - use simple render instead
      renderAllEmployees(); // NEW: Simple render function
    }
  
    // NEW: Simple render function that shows all employees without pagination
    function renderAllEmployees() {
      // Clear containers
      document.getElementById("employeeTableDesktop").innerHTML = "";
      document.getElementById("employeeTableMobile").innerHTML = "";
      
      // Show empty state if no results
      const emptyState = document.getElementById("emptyState");
      if (allEmployees.length === 0) {
        emptyState.style.display = "block";
      } else {
        emptyState.style.display = "none";
      }
      
      // Render all employees
      allEmployees.forEach(emp => {
        renderDesktopRow(emp);
        renderMobileCard(emp);
      });
    }
  
    // Function to get the next sequential employee number
    function getNextEmployeeNumber(employees) {
      if (employees.length === 0) return 1001;
      
      // Extract numbers from existing EM-XXXX IDs
      const numbers = employees
        .map(emp => {
          if (emp.id && emp.id.startsWith('EM-')) {
            return parseInt(emp.id.replace('EM-', '')) || 0;
          }
          return 0;
        })
        .filter(num => num >= 1001);
      
      if (numbers.length === 0) return 1001;
      
      // Get the highest number and add 1
      const maxNumber = Math.max(...numbers);
      return maxNumber + 1;
    }
  
    // Add new employee
    window.addEmployee = function() {
      const firstName = document.getElementById("firstName").value.trim();
      const lastName = document.getElementById("lastName").value.trim();
      const department = document.getElementById("department").value.trim();
      const position = document.getElementById("position").value.trim();
  
      if (!firstName || !lastName || !department || !position) {
        alert("Please fill all fields.");
        return;
      }
  
      // Generate sequential ID (EM-1001, EM-1002, etc.)
      const nextNumber = getNextEmployeeNumber(allEmployees);
      const id = `EM-${nextNumber}`;
      
      const newEmp = { id, firstName, lastName, department, position };
  
      allEmployees.push(newEmp);
      localStorage.setItem("employees", JSON.stringify(allEmployees));
      
      // Clear inputs
      document.getElementById("firstName").value = "";
      document.getElementById("lastName").value = "";
      document.getElementById("department").value = "";
      document.getElementById("position").value = "";
      
      // Re-render all employees
      renderAllEmployees(); // Use simple render instead of filter/pagination
      // updateTotalCount(); // COMMENTED OUT
      alert('Employee added successfully!');
    };
  
    // COMMENTED OUT - Filter employees based on search
    /*
    window.filterEmployees = function() {
      currentSearchTerm = document.getElementById("searchInput").value.toLowerCase().trim();
      
      if (currentSearchTerm === '') {
        filteredEmployees = [...allEmployees];
      } else {
        filteredEmployees = allEmployees.filter(emp => 
          emp.id.toLowerCase().includes(currentSearchTerm) ||
          emp.firstName.toLowerCase().includes(currentSearchTerm) ||
          emp.lastName.toLowerCase().includes(currentSearchTerm) ||
          emp.department.toLowerCase().includes(currentSearchTerm) ||
          emp.position.toLowerCase().includes(currentSearchTerm)
        );
      }
      
      currentPage = 1;
      applyFilterAndPagination();
    };
    */
  
    // COMMENTED OUT - Change items per page
    /*
    window.changeItemsPerPage = function() {
      itemsPerPage = parseInt(document.getElementById("itemsPerPage").value);
      currentPage = 1;
      applyFilterAndPagination();
    };
    */
  
    // COMMENTED OUT - Change page
    /*
    window.changePage = function(direction) {
      const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
      if (direction === 'prev' && currentPage > 1) {
        currentPage--;
      } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
      }
      applyFilterAndPagination();
    };
    */
  
    // COMMENTED OUT - Main function to apply filter, pagination and render
    /*
    function applyFilterAndPagination() {
      const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
      
      // Ensure current page is valid
      if (currentPage > totalPages) currentPage = totalPages || 1;
      if (currentPage < 1) currentPage = 1;
      
      // Get current page employees
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const currentEmployees = filteredEmployees.slice(startIndex, endIndex);
      
      // Clear containers
      document.getElementById("employeeTableDesktop").innerHTML = "";
      document.getElementById("employeeTableMobile").innerHTML = "";
      
      // Show empty state if no results
      const emptyState = document.getElementById("emptyState");
      if (currentEmployees.length === 0) {
        emptyState.style.display = "block";
      } else {
        emptyState.style.display = "none";
      }
      
      // Render employees
      currentEmployees.forEach(emp => {
        renderDesktopRow(emp);
        renderMobileCard(emp);
      });
      
      // Update pagination controls
      updatePaginationControls(totalPages);
    }
    */
  
    // Render desktop row
    function renderDesktopRow(emp) {
      const container = document.getElementById("employeeTableDesktop");
      if (!container) return;
  
      const row = document.createElement("div");
      row.className = "row g-0";
  
      row.innerHTML = `
        <div class="col row-cell border-dark-custom">${emp.id}</div>
        <div class="col row-cell border-dark-custom">${emp.lastName}</div>
        <div class="col row-cell border-dark-custom">${emp.firstName}</div>
        <div class="col row-cell border-dark-custom">${emp.department}</div>
        <div class="col row-cell border-dark-custom">${emp.position}</div>
        <div class="col row-cell border-dark-custom">
          <div class="qr-thumb" onclick="openQRModal('${emp.id}','${emp.firstName}','${emp.lastName}','${emp.department}','${emp.position}')">
            <div id="qr-desk-${emp.id}"></div>
          </div>
        </div>
        <!-- <div class="col row-cell border-dark-custom">
          <button class="btn-delete" onclick="showDeleteConfirmation('${emp.id}')">
            <i class="bi bi-trash3"></i> Remove
          </button>
        </div> -->
      `;
      container.appendChild(row);
  
      // Generate QR
      new QRCode(document.getElementById(`qr-desk-${emp.id}`), {
        text: `${emp.id} | ${emp.firstName} ${emp.lastName} | ${emp.department} | ${emp.position}`,
        width: 65,
        height: 65
      });
    }
  
    // Render mobile card
    function renderMobileCard(emp) {
      const container = document.getElementById("employeeTableMobile");
      if (!container) return;
  
      const card = document.createElement("div");
      card.className = "employee-card";
      const mobileQrId = `qr-mob-${emp.id}`;
  
      card.innerHTML = `
        <div class="card-item">
          <span class="card-label">EMPLOYEE ID</span>
          <span class="card-value">${emp.id}</span>
        </div>
        <div class="card-item">
          <span class="card-label">LAST NAME</span>
          <span class="card-value">${emp.lastName}</span>
        </div>
        <div class="card-item">
          <span class="card-label">FIRST NAME</span>
          <span class="card-value">${emp.firstName}</span>
        </div>
        <div class="card-item">
          <span class="card-label">DEPARTMENT</span>
          <span class="card-value">${emp.department}</span>
        </div>
        <div class="card-item">
          <span class="card-label">POSITION</span>
          <span class="card-value">${emp.position}</span>
        </div>
        <div class="card-item">
          <span class="card-label">QR CODE</span>
          <div class="card-value">
            <div class="qr-thumb" onclick="openQRModal('${emp.id}','${emp.firstName}','${emp.lastName}','${emp.department}','${emp.position}')">
              <div id="${mobileQrId}"></div>
            </div>
          </div>
        </div>
        <!-- <div class="card-item">
          <span class="card-label">ACTION</span>
          <div class="card-value">
            <button class="mobile-delete-btn" onclick="showDeleteConfirmation('${emp.id}')">
              <i class="bi bi-trash3 me-1"></i> Remove
            </button>
          </div>
        </div> -->
      `;
  
      container.appendChild(card);
  
      new QRCode(document.getElementById(mobileQrId), {
        text: `${emp.id} | ${emp.firstName} ${emp.lastName} | ${emp.department} | ${emp.position}`,
        width: 65,
        height: 65
      });
    }
  
    // COMMENTED OUT - Show delete confirmation modal
    /*
    window.showDeleteConfirmation = function(employeeId) {
      const employee = allEmployees.find(emp => emp.id === employeeId);
      if (!employee) return;
      
      document.getElementById('deleteMessage').textContent = 'Are you sure you want to delete this employee?';
      document.getElementById('deleteEmployeeInfo').innerHTML = `
        <strong>${employee.id}</strong><br>
        ${employee.firstName} ${employee.lastName}<br>
        ${employee.department} - ${employee.position}
      `;
      
      employeeToDelete = employeeId;
      
      // Set up confirm button
      document.getElementById('confirmDeleteBtn').onclick = function() {
        deleteEmployee(employeeToDelete);
        deleteModal.hide();
      };
      
      deleteModal.show();
    };
    */
  
    // COMMENTED OUT - Delete single employee
    /*
    function deleteEmployee(employeeId) {
      const index = allEmployees.findIndex(emp => emp.id === employeeId);
      if (index !== -1) {
        const deletedEmployee = allEmployees[index];
        allEmployees.splice(index, 1);
        localStorage.setItem("employees", JSON.stringify(allEmployees));
        
        // Update filtered employees
        filterEmployees();
        updateTotalCount();
        showToast(`Employee ${deletedEmployee.id} removed successfully!`, 'success');
      }
    }
    */
  
    // COMMENTED OUT - Delete all employees
    /*
    window.deleteAllEmployees = function() {
      if (allEmployees.length === 0) {
        showToast('No employees to delete.', 'warning');
        return;
      }
      
      document.getElementById('deleteMessage').textContent = 'Are you sure you want to delete ALL employees?';
      document.getElementById('deleteEmployeeInfo').innerHTML = `
        <strong class="text-danger">${allEmployees.length} employees will be permanently deleted.</strong>
      `;
      
      employeeToDelete = 'ALL';
      
      document.getElementById('confirmDeleteBtn').onclick = function() {
        allEmployees = [];
        filteredEmployees = [];
        localStorage.removeItem("employees");
        
        // Clear containers
        document.getElementById("employeeTableDesktop").innerHTML = "";
        document.getElementById("employeeTableMobile").innerHTML = "";
        
        updateTotalCount();
        applyFilterAndPagination();
        showToast('All employees have been deleted.', 'success');
        deleteModal.hide();
      };
      
      deleteModal.show();
    };
    */
  
    // COMMENTED OUT - Show toast notification
    /*
    function showToast(message, type = 'success') {
      const toast = document.createElement('div');
      toast.className = `toast-notification ${type}`;
      toast.innerHTML = `
        <div class="d-flex align-items-center">
          <i class="bi ${type === 'success' ? 'bi-check-circle-fill text-success' : type === 'error' ? 'bi-exclamation-circle-fill text-danger' : 'bi-exclamation-triangle-fill text-warning'} me-3 fs-4"></i>
          <div>
            <strong>${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Warning'}</strong>
            <p class="mb-0">${message}</p>
          </div>
        </div>
      `;
      
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.remove();
      }, 3000);
    }
    */
  
    // COMMENTED OUT - Update pagination controls
    /*
    function updatePaginationControls(totalPages) {
      document.getElementById("pageInfo").innerHTML = `Page ${currentPage} of ${totalPages || 1}`;
      document.getElementById("prevPage").disabled = currentPage <= 1;
      document.getElementById("nextPage").disabled = currentPage >= totalPages || totalPages === 0;
    }
    */
  
    // COMMENTED OUT - Update total count display
    /*
    function updateTotalCount() {
      document.getElementById("totalEmployees").textContent = allEmployees.length;
    }
    */
  
    // Open QR modal
    window.openQRModal = function(id, firstName, lastName, department, position) {
      const infoDiv = document.getElementById("modalEmployeeInfo");
      infoDiv.innerHTML = `<span class="fw-bold fs-5">${id}</span><br>${firstName} ${lastName}<br>${department} · ${position}`;
  
      const qrContainer = document.getElementById("modalQR");
      qrContainer.innerHTML = "";
  
      new QRCode(qrContainer, {
        text: `${id} | ${firstName} ${lastName} | ${department} | ${position}`,
        width: 220,
        height: 220
      });
  
      const modal = new bootstrap.Modal(document.getElementById('qrModal'));
      modal.show();
    };
  })();