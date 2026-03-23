/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Shield, 
  Folder, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Bell, 
  X, 
  Search,
  BookOpen,
  Settings,
  AlertCircle,
  User,
  Image as ImageIcon,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from './lib/utils';
import { Alarm, VaultEntry, CATEGORIES, UserProfile } from './types';

// --- Constants ---

const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200",
      active 
        ? "bg-black text-white shadow-lg" 
        : "text-gray-500 hover:bg-gray-100 hover:text-black"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={cn("bg-white border border-gray-100 rounded-2xl p-6 shadow-sm", className)}>
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'alarms' | 'vault' | 'guide' | 'settings' | 'profile'>('alarms');
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem('vault_alarms');
    return saved ? JSON.parse(saved) : [];
  });
  const [vault, setVault] = useState<VaultEntry[]>(() => {
    const saved = localStorage.getItem('vault_data');
    return saved ? JSON.parse(saved) : [];
  });
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('vault_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Creative Designer',
      avatarUrl: 'https://picsum.photos/seed/designer/200/200',
      bio: 'Specialized in SEO, SMM, and Graphic Design. Offline-first productivity enthusiast.'
    };
  });
  const [isAddingAlarm, setIsAddingAlarm] = useState(false);
  const [isAddingVault, setIsAddingVault] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);
  const [taskInput, setTaskInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Persistence (Saving only)
  useEffect(() => {
    localStorage.setItem('vault_alarms', JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    localStorage.setItem('vault_data', JSON.stringify(vault));
  }, [vault]);

  useEffect(() => {
    localStorage.setItem('vault_profile', JSON.stringify(profile));
  }, [profile]);

  // Alarm Tick
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = format(now, 'HH:mm');
      const currentDay = now.getDay();

      alarms.forEach(alarm => {
        if (alarm.isActive && alarm.time === currentTime && alarm.days.includes(currentDay)) {
          if (!ringingAlarm || ringingAlarm.id !== alarm.id) {
            setRingingAlarm(alarm);
          }
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms, ringingAlarm]);

  // Handlers
  const addAlarm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const selectedDays = formData.getAll('days').map(Number);
    
    if (selectedDays.length === 0) {
      alert('Please select at least one day of the week.');
      return;
    }

    const newAlarm: Alarm = {
      id: crypto.randomUUID(),
      time: formData.get('time') as string,
      label: formData.get('label') as string,
      category: formData.get('category') as string,
      task: formData.get('task') as string,
      isActive: true,
      days: selectedDays,
    };
    setAlarms([...alarms, newAlarm]);
    setIsAddingAlarm(false);
  };

  const addVaultEntry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newEntry: VaultEntry = {
      id: crypto.randomUUID(),
      title: formData.get('title') as string,
      content: formData.get('content') as string,
      category: formData.get('category') as string,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setVault([...vault, newEntry]);
    setIsAddingVault(false);
  };

  const deleteAlarm = (id: string) => setAlarms(alarms.filter(a => a.id !== id));
  const deleteVault = (id: string) => setVault(vault.filter(v => v.id !== id));
  const toggleAlarm = (id: string) => {
    setAlarms(alarms.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const stopAlarm = () => {
    if (ringingAlarm && taskInput.trim().toLowerCase() === ringingAlarm.task.toLowerCase()) {
      setRingingAlarm(null);
      setTaskInput('');
    }
  };

  const exportData = () => {
    const data = { alarms, vault };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vault_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.alarms) setAlarms(data.alarms);
        if (data.vault) setVault(data.vault);
        alert('Backup restored successfully!');
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  const filteredVault = vault.filter(v => 
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row text-gray-900 font-sans pb-20 md:pb-0">
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-white border-r border-gray-100 p-6 flex flex-col gap-8 hidden md:flex h-screen sticky top-0">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Shield className="text-white" size={18} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">VaultAlarm</h1>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          <SidebarItem 
            icon={Clock} 
            label="Smart Alarms" 
            active={activeTab === 'alarms'} 
            onClick={() => setActiveTab('alarms')} 
          />
          <SidebarItem 
            icon={Folder} 
            label="Data Vault" 
            active={activeTab === 'vault'} 
            onClick={() => setActiveTab('vault')} 
          />
          <SidebarItem 
            icon={User} 
            label="Profile" 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
          />
          <SidebarItem 
            icon={BookOpen} 
            label="No-Code Guide" 
            active={activeTab === 'guide'} 
            onClick={() => setActiveTab('guide')} 
          />
          <SidebarItem 
            icon={Settings} 
            label="Settings" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
        </nav>

        <div className="p-4 bg-gray-50 rounded-2xl">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Status</p>
          <div className="flex items-center gap-2 text-sm font-medium text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Offline Active
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-gray-100 p-4 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
            <Shield className="text-white" size={14} />
          </div>
          <h1 className="text-lg font-bold tracking-tight">VaultAlarm</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Offline</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              {activeTab === 'alarms' && "Productivity Alarms"}
              {activeTab === 'vault' && "Lifetime Data Vault"}
              {activeTab === 'profile' && "User Profile"}
              {activeTab === 'guide' && "MIT App Inventor Guide"}
              {activeTab === 'settings' && "System Settings"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {activeTab === 'alarms' && "Set task-based reminders."}
              {activeTab === 'vault' && "Secure local storage."}
              {activeTab === 'profile' && "Manage your information."}
              {activeTab === 'guide' && "No-Code logic guide."}
              {activeTab === 'settings' && "Manage backups."}
            </p>
          </div>

          {activeTab === 'alarms' && (
            <button 
              onClick={() => setIsAddingAlarm(true)}
              className="w-full sm:w-auto bg-black text-white px-5 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:scale-105 transition-transform"
            >
              <Plus size={18} /> Add Alarm
            </button>
          )}

          {activeTab === 'vault' && (
            <button 
              onClick={() => setIsAddingVault(true)}
              className="w-full sm:w-auto bg-black text-white px-5 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:scale-105 transition-transform"
            >
              <Plus size={18} /> New Entry
            </button>
          )}
        </header>

        <div className="max-w-5xl mx-auto">
          {activeTab === 'alarms' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {alarms.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
                  <Clock className="mx-auto text-gray-300 mb-4" size={48} />
                  <h3 className="text-lg font-medium text-gray-900">No alarms set</h3>
                  <p className="text-gray-500">Add your first smart reminder to stay productive.</p>
                </div>
              )}
              {alarms.map(alarm => (
                <motion.div layout key={alarm.id}>
                  <Card className={cn("relative overflow-hidden group", !alarm.isActive && "opacity-60")}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{alarm.category}</span>
                        <h3 className="text-4xl font-bold mt-1">{alarm.time}</h3>
                        <p className="text-gray-600 font-medium mt-1">{alarm.label}</p>
                        <div className="flex gap-1 mt-2">
                          {DAYS_SHORT.map((day, idx) => (
                            <span 
                              key={idx} 
                              className={cn(
                                "text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full",
                                alarm.days.includes(idx) 
                                  ? "bg-black text-white" 
                                  : "bg-gray-100 text-gray-300"
                              )}
                            >
                              {day}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => toggleAlarm(alarm.id)}
                          className={cn(
                            "w-12 h-6 rounded-full transition-colors relative",
                            alarm.isActive ? "bg-black" : "bg-gray-200"
                          )}
                        >
                          <div className={cn(
                            "w-4 h-4 bg-white rounded-full absolute top-1 transition-all",
                            alarm.isActive ? "right-1" : "left-1"
                          )} />
                        </button>
                        <button 
                          onClick={() => deleteAlarm(alarm.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
                      <AlertCircle size={14} className="text-gray-400" />
                      <p className="text-xs text-gray-500">
                        Task: <span className="font-bold text-gray-700">Type "{alarm.task}"</span> to stop.
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {activeTab === 'vault' && (
            <div className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Search keywords, assets, or notes..."
                  className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-black/5 shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVault.map(entry => (
                  <motion.div layout key={entry.id}>
                    <Card className="h-full flex flex-col hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <span className="px-2 py-1 bg-gray-100 rounded text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                          {entry.category}
                        </span>
                        <button 
                          onClick={() => deleteVault(entry.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <h3 className="font-bold text-lg mb-2">{entry.title}</h3>
                      <p className="text-gray-600 text-sm flex-1 line-clamp-4 whitespace-pre-wrap">{entry.content}</p>
                      <div className="mt-4 pt-4 border-t border-gray-50 text-[10px] text-gray-400 font-medium">
                        LAST UPDATED: {format(entry.updatedAt, 'MMM d, yyyy HH:mm')}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-1 flex flex-col items-center text-center">
                  <div className="relative group mb-6">
                    <img 
                      src={profile.avatarUrl} 
                      alt="Avatar" 
                      className="w-32 h-32 rounded-full object-cover border-4 border-gray-50 shadow-lg"
                      referrerPolicy="no-referrer"
                    />
                    <button className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform">
                      <Camera size={16} />
                    </button>
                  </div>
                  <h3 className="text-2xl font-bold">{profile.name}</h3>
                  <p className="text-gray-500 text-sm mt-2 leading-relaxed">{profile.bio}</p>
                </Card>

                <Card className="lg:col-span-2">
                  <h3 className="text-xl font-bold mb-6">Edit Profile</h3>
                  <form className="space-y-6" onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    setProfile({
                      ...profile,
                      name: formData.get('name') as string,
                      bio: formData.get('bio') as string
                    });
                    alert('Profile updated locally!');
                  }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Full Name</label>
                        <input 
                          name="name"
                          defaultValue={profile.name}
                          className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-black/5" 
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Profile Image URL</label>
                        <input 
                          name="avatarUrl"
                          defaultValue={profile.avatarUrl}
                          className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-black/5" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Short Bio</label>
                      <textarea 
                        name="bio"
                        defaultValue={profile.bio}
                        rows={4}
                        className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-black/5 resize-none" 
                      />
                    </div>
                    <button type="submit" className="bg-black text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-shadow">
                      Save Changes
                    </button>
                  </form>
                </Card>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <ImageIcon size={20} className="text-gray-400" />
                  <h3 className="text-xl font-bold">Portfolio Assets</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    'https://picsum.photos/seed/work1/400/400',
                    'https://picsum.photos/seed/work2/400/400',
                    'https://picsum.photos/seed/work3/400/400',
                    'https://picsum.photos/seed/work4/400/400'
                  ].map((url, i) => (
                    <motion.div 
                      whileHover={{ scale: 1.02 }}
                      key={i} 
                      className="aspect-square rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
                    >
                      <img 
                        src={url} 
                        alt={`Work ${i+1}`} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-8">
              <Card>
                <h3 className="text-xl font-bold mb-4">MIT App Inventor / Kodular Logic</h3>
                <p className="text-gray-600 mb-6">Follow this logic to build these features in a No-Code environment.</p>
                
                <div className="space-y-6">
                  <section>
                    <h4 className="font-bold text-black flex items-center gap-2">
                      <div className="w-6 h-6 bg-black text-white rounded flex items-center justify-center text-xs">1</div>
                      Smart Alarm Logic
                    </h4>
                    <ul className="list-disc pl-10 mt-2 text-gray-600 space-y-2">
                      <li><strong>Component:</strong> Use the <code className="bg-gray-100 px-1 rounded">Clock</code> component.</li>
                      <li><strong>Logic:</strong> Set <code className="bg-gray-100 px-1 rounded">TimerInterval</code> to 1000ms (1 second).</li>
                      <li><strong>Event:</strong> In <code className="bg-gray-100 px-1 rounded">Clock.Timer</code>, compare <code className="bg-gray-100 px-1 rounded">Clock.Now</code> (formatted to HH:mm) with your stored alarm time.</li>
                      <li><strong>Task Snooze:</strong> When triggered, open a VerticalArrangement (Overlay). Disable the "Stop" button until a <code className="bg-gray-100 px-1 rounded">TextBox.Text</code> matches your Task string.</li>
                    </ul>
                  </section>

                  <section>
                    <h4 className="font-bold text-black flex items-center gap-2">
                      <div className="w-6 h-6 bg-black text-white rounded flex items-center justify-center text-xs">2</div>
                      Data Vault (Local Storage)
                    </h4>
                    <ul className="list-disc pl-10 mt-2 text-gray-600 space-y-2">
                      <li><strong>Component:</strong> Use <code className="bg-gray-100 px-1 rounded">TinyDB</code> for simple data.</li>
                      <li><strong>Offline:</strong> TinyDB saves data directly to the phone's internal storage, requiring no internet.</li>
                    </ul>
                  </section>

                  <section>
                    <h4 className="font-bold text-black flex items-center gap-2">
                      <div className="w-6 h-6 bg-black text-white rounded flex items-center justify-center text-xs">3</div>
                      Backup & Restore
                    </h4>
                    <ul className="list-disc pl-10 mt-2 text-gray-600 space-y-2">
                      <li><strong>Component:</strong> Use <code className="bg-gray-100 px-1 rounded">File</code> component.</li>
                      <li><strong>Export:</strong> Convert your TinyDB data to a JSON string and save it as <code className="bg-gray-100 px-1 rounded">backup.txt</code>.</li>
                    </ul>
                  </section>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <Card>
                <h3 className="text-lg font-bold mb-4">Backup & Recovery</h3>
                <p className="text-gray-500 text-sm mb-6">
                  Export your data to a JSON file. You can move this file to another device and import it to restore your vault and alarms.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={exportData}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
                  >
                    <Download size={18} /> Export Backup
                  </button>
                  <label className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-colors cursor-pointer">
                    <Upload size={18} /> Import Backup
                    <input type="file" accept=".json" onChange={importData} className="hidden" />
                  </label>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <button 
          onClick={() => setActiveTab('alarms')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'alarms' ? "text-black" : "text-gray-400")}
        >
          <Clock size={20} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Alarms</span>
        </button>
        <button 
          onClick={() => setActiveTab('vault')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'vault' ? "text-black" : "text-gray-400")}
        >
          <Folder size={20} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Vault</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'profile' ? "text-black" : "text-gray-400")}
        >
          <User size={20} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Profile</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'settings' ? "text-black" : "text-gray-400")}
        >
          <Settings size={20} />
          <span className="text-[10px] font-bold uppercase tracking-wider">System</span>
        </button>
      </nav>

      {/* Modals */}
      <AnimatePresence>
        {isAddingAlarm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">New Smart Alarm</h3>
                <button onClick={() => setIsAddingAlarm(false)} className="text-gray-400 hover:text-black">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={addAlarm} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Time</label>
                  <input required name="time" type="time" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Label</label>
                  <input required name="label" placeholder="e.g. SEO Audit Session" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
                  <select name="category" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Repeat Days</label>
                  <div className="flex justify-between gap-1">
                    {DAYS_SHORT.map((day, index) => (
                      <label key={index} className="flex-1">
                        <input 
                          type="checkbox" 
                          name="days" 
                          value={index} 
                          className="hidden peer" 
                          defaultChecked 
                        />
                        <div className="h-10 flex items-center justify-center rounded-xl bg-gray-50 text-gray-400 font-bold text-xs cursor-pointer peer-checked:bg-black peer-checked:text-white transition-all hover:bg-gray-100">
                          {day}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Task to Stop</label>
                  <input required name="task" placeholder="e.g. Audit Complete" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5" />
                </div>
                <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold mt-4 hover:shadow-lg transition-shadow">
                  Save Alarm
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {isAddingVault && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">Vault Entry</h3>
                <button onClick={() => setIsAddingVault(false)} className="text-gray-400 hover:text-black">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={addVaultEntry} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Title</label>
                  <input required name="title" placeholder="e.g. Client X - Keyword List" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
                  <select name="category" className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Content</label>
                  <textarea required name="content" rows={6} placeholder="Paste links, keywords, or notes here..." className="w-full bg-gray-50 border-none rounded-xl p-3 focus:ring-2 focus:ring-black/5 resize-none" />
                </div>
                <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold mt-4 hover:shadow-lg transition-shadow">
                  Save to Vault
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {ringingAlarm && (
          <div className="fixed inset-0 bg-red-600 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-md w-full text-center text-white"
            >
              <div className="mb-8 flex justify-center">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center animate-ping absolute" />
                <div className="w-24 h-24 bg-white/30 rounded-full flex items-center justify-center relative">
                  <Bell size={48} className="animate-bounce" />
                </div>
              </div>
              <h2 className="text-6xl font-black mb-2">{ringingAlarm.time}</h2>
              <p className="text-2xl font-bold mb-8">{ringingAlarm.label}</p>
              
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
                <p className="text-sm font-bold uppercase tracking-widest mb-4 opacity-80">Task to Stop Alarm</p>
                <p className="text-xl font-medium mb-6 italic">Type: "{ringingAlarm.task}"</p>
                <input 
                  autoFocus
                  type="text" 
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Type here..."
                  className="w-full bg-white/20 border-2 border-white/30 rounded-2xl p-4 text-center text-xl placeholder:text-white/40 focus:outline-none focus:border-white transition-colors"
                />
                <button 
                  onClick={stopAlarm}
                  disabled={taskInput.trim().toLowerCase() !== ringingAlarm.task.toLowerCase()}
                  className={cn(
                    "w-full py-4 rounded-2xl font-black text-xl mt-6 transition-all",
                    taskInput.trim().toLowerCase() === ringingAlarm.task.toLowerCase()
                      ? "bg-white text-red-600 shadow-xl scale-105"
                      : "bg-white/10 text-white/40 cursor-not-allowed"
                  )}
                >
                  STOP ALARM
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
