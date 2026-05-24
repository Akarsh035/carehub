import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, Video, FileText, Pill, ChevronRight, Home, User, ArrowLeft, HeartPulse, Stethoscope, CheckCircle, Activity } from 'lucide-react';

const DOCTORS = [
  { id: 'dr_ravi', name: 'Dr. Ravi Kumar', specialty: 'Cardiology', color: '0076B6' },
  { id: 'dr_anjali', name: 'Dr. Anjali Desai', specialty: 'Pediatrics', color: 'E35E5B' },
  { id: 'dr_shah', name: 'Dr. Amit Shah', specialty: 'Orthopedics', color: '10B981' },
  { id: 'dr_mehta', name: 'Dr. Priya Mehta', specialty: 'Dermatology', color: '8B5CF6' }
];

const INITIAL_QUEUES = DOCTORS.reduce((acc, doc) => {
  acc[doc.id] = { currentTokenRunning: 0, nextTokenToAssign: 1 };
  return acc;
}, {});

function useSyncedState(key, initialValue) {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue) {
        setState(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [state, setState];
}

function App() {
  const [user, setUser] = useState(null); 
  const [currentView, setCurrentView] = useState('home');
  const [showPrescription, setShowPrescription] = useState(false);

  const [nameInput, setNameInput] = useState('');
  const [mobileInput, setMobileInput] = useState('');
  
  // For Staff view - which doctor's queue they are currently managing
  const [selectedStaffDoc, setSelectedStaffDoc] = useState('dr_ravi');

  // Synced Database
  const [appointments, setAppointments] = useSyncedState('nhcare_appointments', []);
  const [queues, setQueues] = useSyncedState('nhcare_queues', INITIAL_QUEUES);

  // --- LOGIN VIEW ---
  if (!user) {
    return (
      <div className="app-container" style={{display: 'flex', flexDirection: 'column', minHeight: '100vh', justifyContent: 'center', padding: '2rem'}}>
        <div style={{textAlign: 'center', marginBottom: '2rem'}}>
          <div style={{width: '70px', height: '70px', backgroundColor: 'var(--primary)', borderRadius: '20px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 16px rgba(0,118,182,0.2)'}}>
            <Activity size={36} />
          </div>
          <h1 style={{marginTop: '1rem', color: 'var(--text-main)', fontSize: '1.75rem', fontWeight: 'bold', letterSpacing: '-0.5px'}}>Carehub</h1>
        </div>
        
        <div className="login-form" style={{backgroundColor: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)'}}>
          <h3 style={{marginBottom: '1rem', color: 'var(--text-main)'}}>Patient Login</h3>
          <input 
            type="text" 
            placeholder="Your Full Name" 
            className="custom-input" 
            value={nameInput} 
            onChange={e => setNameInput(e.target.value)}
            style={{marginBottom: '1rem'}}
          />
          <input 
            type="text" 
            placeholder="Your Mobile Number" 
            className="custom-input" 
            value={mobileInput} 
            onChange={e => setMobileInput(e.target.value)}
            style={{marginBottom: '1.5rem'}}
          />
          <button 
            className="primary-btn" 
            onClick={() => {
              if(!nameInput || !mobileInput) return alert("Please enter name and mobile.");
              setUser({ role: 'patient', name: nameInput, mobile: mobileInput });
            }}
            style={{marginBottom: '1.5rem'}}
          >
            Login as Patient
          </button>
          
          <div style={{borderTop: '1px solid var(--border-color)', margin: '1rem 0'}}></div>
          
          <button 
            className="primary-btn-outline" 
            onClick={() => setUser({ role: 'staff', name: 'Reception Desk', mobile: 'admin' })}
            style={{width: '100%', borderColor: 'var(--secondary)', color: 'var(--secondary)'}}
          >
            Login as Hospital Staff
          </button>
        </div>
      </div>
    );
  }

  // --- STAFF VIEW (RECEPTION DASHBOARD) ---
  if (user.role === 'staff') {
    const docQueue = queues[selectedStaffDoc] || { currentTokenRunning: 0, nextTokenToAssign: 1 };
    const docAppointments = appointments.filter(a => a.doctorId === selectedStaffDoc);

    return (
      <div className="app-container" style={{maxWidth: '100%', minHeight: '100vh', backgroundColor: '#F3F4F6'}}>
        <header className="app-header" style={{borderBottomLeftRadius: '0', borderBottomRightRadius: '0', paddingBottom: '1.5rem'}}>
          <div className="header-top" style={{marginBottom: 0}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <Activity size={32} />
              <div>
                <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>Hospital Dashboard</p>
                <h1 className="user-greeting">Reception Desk</h1>
              </div>
            </div>
            <button className="primary-btn-outline" style={{borderColor: 'white', color: 'white', padding: '0.5rem 1rem'}} onClick={() => setUser(null)}>Logout</button>
          </div>
        </header>

        <main className="main-content" style={{padding: '2rem', maxWidth: '1200px', margin: '0 auto'}}>
          
          {/* Doctor Selector */}
          <div style={{marginBottom: '2rem', backgroundColor: 'white', padding: '1rem 1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '1rem'}}>
             <span style={{fontWeight: '600', color: 'var(--text-main)'}}>Managing Queue For:</span>
             <select 
               style={{padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '1rem', outline: 'none', flex: 1, maxWidth: '300px'}}
               value={selectedStaffDoc}
               onChange={(e) => setSelectedStaffDoc(e.target.value)}
             >
               {DOCTORS.map(doc => (
                 <option key={doc.id} value={doc.id}>{doc.name} ({doc.specialty})</option>
               ))}
             </select>
          </div>

          <div style={{display: 'flex', gap: '2rem', flexWrap: 'wrap'}}>
            
            {/* Queue Control Panel */}
            <div style={{flex: '1', minWidth: '350px', backgroundColor: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', alignSelf: 'flex-start'}}>
              <h2 style={{marginBottom: '1.5rem', color: 'var(--text-main)'}}>Live Queue Control</h2>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px'}}>
                <div>
                  <p style={{color: 'var(--primary)', fontWeight: '600'}}>Currently Serving</p>
                  <h1 style={{fontSize: '3.5rem', color: 'var(--primary)', margin: 0}}>#{docQueue.currentTokenRunning}</h1>
                </div>
                <div style={{textAlign: 'right'}}>
                  <p style={{color: 'var(--text-muted)'}}>Next to assign:</p>
                  <h3 style={{color: 'var(--text-main)'}}>#{docQueue.nextTokenToAssign}</h3>
                </div>
              </div>

              <button 
                className="primary-btn" 
                style={{fontSize: '1.1rem', padding: '1.25rem', marginBottom: '1rem'}}
                onClick={() => {
                  setQueues(prev => ({
                    ...prev,
                    [selectedStaffDoc]: {
                      ...prev[selectedStaffDoc],
                      currentTokenRunning: prev[selectedStaffDoc].currentTokenRunning + 1
                    }
                  }));
                }}
              >
                Call Next Patient (Token #{docQueue.currentTokenRunning + 1})
              </button>
              
              <button 
                className="primary-btn-outline" 
                style={{width: '100%', borderColor: 'var(--text-muted)', color: 'var(--text-muted)'}}
                onClick={() => {
                  if(window.confirm(`Are you sure you want to reset the queue for ${DOCTORS.find(d => d.id === selectedStaffDoc).name}?`)) {
                    setAppointments(prev => prev.filter(a => a.doctorId !== selectedStaffDoc));
                    setQueues(prev => ({
                      ...prev,
                      [selectedStaffDoc]: { currentTokenRunning: 0, nextTokenToAssign: 1 }
                    }));
                  }
                }}
              >
                Reset This Queue
              </button>
            </div>

            {/* Appointments List */}
            <div style={{flex: '2', minWidth: '400px'}}>
              <h2 style={{marginBottom: '1.5rem', color: 'var(--text-main)'}}>Today's Patients ({docAppointments.length})</h2>
              {docAppointments.length === 0 ? (
                <div className="empty-state" style={{padding: '4rem 2rem'}}>
                  <Stethoscope size={48} color="var(--text-muted)" style={{opacity: 0.3, marginBottom: '1rem'}}/>
                  No patients have booked for this doctor yet.
                </div>
              ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                  {docAppointments.map(apt => {
                    const isCurrent = apt.token === docQueue.currentTokenRunning;
                    const isDone = apt.token < docQueue.currentTokenRunning;
                    
                    return (
                      <div key={apt.id} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                        backgroundColor: 'white', padding: '1.25rem 1.5rem', borderRadius: '12px', 
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)', 
                        borderLeft: isCurrent ? '5px solid var(--success)' : isDone ? '5px solid var(--text-muted)' : '5px solid var(--primary)',
                        opacity: isDone ? 0.6 : 1
                      }}>
                        <div>
                          <span style={{fontWeight: '700', color: isCurrent ? 'var(--success)' : 'var(--primary)', marginRight: '1rem', fontSize: '1.1rem'}}>Token #{apt.token}</span>
                          <span style={{fontWeight: '600', color: 'var(--text-main)', fontSize: '1.1rem'}}>{apt.patientName}</span>
                          <span style={{color: 'var(--text-muted)', marginLeft: '1rem', fontSize: '0.9rem'}}>{apt.mobile}</span>
                        </div>
                        <div>
                          {isCurrent ? (
                            <span style={{color: 'white', backgroundColor: 'var(--success)', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600'}}>In Cabin</span>
                          ) : isDone ? (
                            <span style={{color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '500'}}>Completed</span>
                          ) : (
                            <span style={{color: 'var(--primary)', backgroundColor: 'var(--primary-light)', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600'}}>Waiting</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // --- PATIENT BOOKING VIEW ---
  if (currentView === 'booking') {
    return (
      <div className="app-container">
        <header className="app-header" style={{paddingBottom: '1.5rem', borderBottomLeftRadius: '0', borderBottomRightRadius: '0'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <ArrowLeft size={24} cursor="pointer" onClick={() => setCurrentView('home')} />
            <h2 style={{fontSize: '1.25rem', fontWeight: '600'}}>Select Doctor</h2>
          </div>
        </header>
        <main className="main-content">
           <div className="doctor-list" style={{marginTop: '1rem'}}>
             {DOCTORS.map(doc => (
               <div key={doc.id} className="doctor-card" onClick={() => {
                  const docQueue = queues[doc.id] || { nextTokenToAssign: 1 };
                  const assignedToken = docQueue.nextTokenToAssign;
                  
                  // Add appointment
                  setAppointments(prev => [...prev, {
                    id: Date.now(),
                    patientName: user.name,
                    mobile: user.mobile,
                    doctorId: doc.id,
                    doctor: doc.name,
                    specialty: doc.specialty,
                    token: assignedToken
                  }]);
                  
                  // Increment queue next token
                  setQueues(prev => ({
                    ...prev,
                    [doc.id]: {
                      ...prev[doc.id],
                      nextTokenToAssign: assignedToken + 1
                    }
                  }));
                  
                  setCurrentView('home');
               }}>
                  <div className="doc-avatar">
                    <img src={`https://ui-avatars.com/api/?name=${doc.name.replace(' ', '+')}&background=${doc.color}&color=fff`} alt={doc.name} style={{borderRadius: '50%', width: '100%'}}/>
                  </div>
                  <div className="doc-info" style={{flex: 1}}>
                    <h4>{doc.name}</h4>
                    <p>{doc.specialty}</p>
                  </div>
                  <button className="small-btn">Book</button>
               </div>
             ))}
           </div>
        </main>
      </div>
    );
  }

  // --- PATIENT HOME VIEW ---
  const myAppointments = appointments.filter(a => a.mobile === user.mobile);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-top">
          <div>
            <p style={{ fontSize: '0.85rem', opacity: 0.9 }}>Hi,</p>
            <h1 className="user-greeting">{user.name.split(' ')[0]}</h1>
          </div>
          <div className="location-picker">
            <MapPin size={16} />
            <span>NH City, B'lore</span>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="section-title">
          <span>Your Live Queue Status</span>
        </div>
        
        {myAppointments.length > 0 ? (
          myAppointments.map(apt => {
            const docQueue = queues[apt.doctorId] || { currentTokenRunning: 0 };
            const tokensAhead = apt.token - docQueue.currentTokenRunning;
            const isMyTurn = tokensAhead === 0;
            const isDone = tokensAhead < 0;
            const estWaitTime = tokensAhead > 0 ? tokensAhead * 10 : 0; 

            if (isDone) {
              return (
                 <div key={apt.id} className="appointment-card" style={{borderLeftColor: 'var(--text-muted)', opacity: 0.7}}>
                    <div className="apt-header">
                      <span className="apt-badge" style={{backgroundColor: '#E5E7EB', color: 'var(--text-muted)'}}>Consultation Completed</span>
                    </div>
                    <div className="apt-doctor" style={{marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <div>
                        <h4>Token #{apt.token} with {apt.doctor}</h4>
                        <p style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{apt.specialty}</p>
                      </div>
                      <button 
                        className="small-btn" 
                        style={{backgroundColor: 'white', border: '1px solid var(--border-color)', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem'}}
                        onClick={() => setShowPrescription(true)}
                      >
                        <FileText size={14} /> Prescription
                      </button>
                    </div>
                 </div>
              );
            }

            return (
              <div key={apt.id} className="appointment-card" style={{borderLeftColor: isMyTurn ? 'var(--success)' : 'var(--primary)'}}>
                <div className="apt-header" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem'}}>
                  <span className="apt-badge" style={{backgroundColor: isMyTurn ? '#D1FAE5' : 'var(--primary-light)', color: isMyTurn ? 'var(--success)' : 'var(--primary)', width: '100%', textAlign: 'center', padding: '0.5rem', fontSize: '0.85rem'}}>
                    {isMyTurn ? 'IT IS YOUR TURN' : `Your Token: #${apt.token}`}
                  </span>
                  <div style={{fontWeight: '600', color: 'var(--text-main)', marginTop: '0.5rem'}}>{apt.doctor} <span style={{fontWeight: '400', fontSize: '0.85rem', color: 'var(--text-muted)'}}>({apt.specialty})</span></div>
                </div>
                
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1.5rem 0'}}>
                   <div style={{textAlign: 'center', flex: 1}}>
                      <p style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Currently Serving</p>
                      <h2 style={{fontSize: '2.5rem', color: 'var(--primary)'}}>#{docQueue.currentTokenRunning}</h2>
                   </div>
                   <ChevronRight size={32} color="var(--border-color)" />
                   <div style={{textAlign: 'center', flex: 1}}>
                      <p style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Your Token</p>
                      <h2 style={{fontSize: '2.5rem', color: isMyTurn ? 'var(--success)' : 'var(--text-main)'}}>#{apt.token}</h2>
                   </div>
                </div>

                <div className="apt-time" style={{backgroundColor: isMyTurn ? 'var(--success)' : '#F4F7FA', color: isMyTurn ? 'white' : 'var(--text-main)', display: 'flex', justifyContent: 'center', padding: '1rem'}}>
                  {isMyTurn ? (
                    <><CheckCircle size={20} /><span style={{marginLeft: '0.5rem', fontWeight: '600'}}> Proceed to Cabin immediately.</span></>
                  ) : (
                    <>
                    <Clock size={18} color="var(--primary)" style={{marginRight: '0.5rem'}}/>
                    <span>Est. Wait: <strong>{estWaitTime} mins</strong></span>
                    <span style={{marginLeft: 'auto', fontSize: '0.85rem'}}>({tokensAhead} patients ahead)</span>
                    </>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state">
             <Stethoscope size={48} color="var(--text-muted)" style={{opacity: 0.2, marginBottom: '1rem'}} />
             <p style={{color: 'var(--text-muted)', marginBottom: '1.25rem', fontSize: '0.9rem'}}>No active appointments</p>
             <button className="primary-btn-outline" onClick={() => setCurrentView('booking')}>Book Appointment</button>
          </div>
        )}

        <div className="section-title" style={{marginTop: '2rem'}}>
          <span>What do you need?</span>
        </div>
        <div className="services-grid">
          <div className="service-item" onClick={() => setCurrentView('booking')}>
            <div className="service-icon"><Calendar size={24} /></div>
            <span className="service-label">Book Consult</span>
          </div>
          <div className="service-item">
            <div className="service-icon"><Video size={24} /></div>
            <span className="service-label">Video Consult</span>
          </div>
          <div className="service-item">
            <div className="service-icon"><FileText size={24} /></div>
            <span className="service-label">Lab Tests</span>
          </div>
          <div className="service-item">
            <div className="service-icon"><Pill size={24} /></div>
            <span className="service-label">Medicines</span>
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="nav-item active">
          <Home size={24} />
          <span>Home</span>
        </div>
        <div className="nav-item" onClick={() => { setUser(null); setCurrentView('home'); }}>
          <User size={24} />
          <span>Logout</span>
        </div>
      </nav>

      {/* Prescription Modal Popup */}
      {showPrescription && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999, 
          display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem',
          backdropFilter: 'blur(3px)'
        }} onClick={() => setShowPrescription(false)}>
          <div style={{backgroundColor: 'white', borderRadius: '16px', padding: '1.25rem', width: '100%', maxWidth: '380px', maxHeight: '85vh', overflow: 'auto', position: 'relative', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'}} onClick={e => e.stopPropagation()}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
              <h3 style={{color: 'var(--text-main)', margin: 0}}>Digital Prescription</h3>
              <button onClick={() => setShowPrescription(false)} style={{background: 'none', border: 'none', fontSize: '1.75rem', cursor: 'pointer', color: 'var(--text-muted)', lineHeight: 1}}>&times;</button>
            </div>
            
            <div style={{width: '100%', backgroundColor: '#fdfdfd', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: 'inset 0 0 10px rgba(0,0,0,0.02)'}}>
              <div style={{borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between'}}>
                 <div>
                   <h2 style={{color: 'var(--primary)', margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem'}}><Activity size={18}/> Carehub</h2>
                 </div>
                 <div style={{textAlign: 'right'}}>
                   <h3 style={{margin: 0, fontSize: '1rem', color: 'var(--text-main)'}}>Prescription</h3>
                   <p style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{new Date().toLocaleDateString()}</p>
                 </div>
              </div>
              
              <div style={{marginBottom: '1.5rem'}}>
                <p style={{fontSize: '0.85rem', margin: '0 0 0.25rem 0'}}><strong>Patient:</strong> {user?.name || 'Patient'}</p>
                <p style={{fontSize: '0.85rem', margin: 0}}><strong>Age/Sex:</strong> 32 / M</p>
              </div>

              <div style={{minHeight: '120px', borderLeft: '3px solid var(--primary-light)', paddingLeft: '1rem'}}>
                <h4 style={{fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '1rem', fontFamily: 'serif'}}>Rx</h4>
                <ul style={{listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem', color: 'var(--text-main)'}}>
                  <li style={{marginBottom: '0.75rem'}}><strong>1. Paracetamol 500mg</strong><br/><span style={{color: 'var(--text-muted)', fontSize: '0.8rem'}}>1 tablet after meals (1-0-1) x 5 days</span></li>
                  <li style={{marginBottom: '0.75rem'}}><strong>2. Vitamin C 1000mg</strong><br/><span style={{color: 'var(--text-muted)', fontSize: '0.8rem'}}>1 tablet daily (1-0-0) x 10 days</span></li>
                </ul>
              </div>
              
              <div style={{borderTop: '1px dashed var(--border-color)', paddingTop: '1rem', marginTop: '1rem', display: 'flex', justifyContent: 'flex-end'}}>
                <div style={{textAlign: 'center', opacity: 0.5}}>
                  <div style={{borderBottom: '1px solid var(--text-main)', width: '100px', marginBottom: '0.25rem'}}></div>
                  <p style={{fontSize: '0.7rem', margin: 0}}>Digital Signature</p>
                </div>
              </div>
            </div>
                 
            <button className="primary-btn" style={{marginTop: '1.5rem'}} onClick={() => setShowPrescription(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
