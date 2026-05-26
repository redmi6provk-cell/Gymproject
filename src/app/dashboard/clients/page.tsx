'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Client } from '@/types';
import Link from 'next/link';
import { 
  Search, 
  X, 
  ChevronRight, 
  Phone, 
  Calendar,
  Filter,
  UserPlus,
  Dumbbell
} from 'lucide-react';
import toast from 'react-hot-toast';

function ClientsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [goalFilter, setGoalFilter] = useState('All');
  
  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('Fat Loss');
  const [joiningDate, setJoiningDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [medicalIssues, setMedicalIssues] = useState('');
  const [notes, setNotes] = useState('');

  // Fetch clients
  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setClients(data || []);
    } catch (err: any) {
      console.error('Error fetching clients:', err);
      if (err.message && !err.message.includes('relation "clients" does not exist')) {
        toast.error('Failed to load clients directory');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Open drawer if URL query param ?add=true is present
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setIsDrawerOpen(true);
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete('add');
      router.replace(`/dashboard/clients?${newParams.toString()}`);
    }
  }, [searchParams, router]);

  const handleAddClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      toast.error('Name and Phone Number are required fields');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('clients').insert({
        name,
        phone,
        age: age ? parseInt(age) : null,
        gender,
        height: height ? parseFloat(height) : null,
        weight: weight ? parseFloat(weight) : null,
        goal,
        joining_date: joiningDate,
        medical_issues: medicalIssues || null,
        notes: notes || null
      });

      if (error) throw error;

      toast.success(`${name} registered successfully!`);
      setIsDrawerOpen(false);
      
      // Reset form fields
      setName('');
      setPhone('');
      setAge('');
      setHeight('');
      setWeight('');
      setMedicalIssues('');
      setNotes('');
      setGoal('Fat Loss');
      setJoiningDate(new Date().toISOString().split('T')[0]);

      // Re-fetch directory
      fetchClients();
    } catch (err: any) {
      toast.error(err.message || 'Error registering client');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter clients
  const filteredClients = clients.filter((client) => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm);
    
    const matchesGoal = goalFilter === 'All' || client.goal === goalFilter;

    return matchesSearch && matchesGoal;
  });

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Client Directory</h1>
          <p className="text-slate-500 mt-1 text-sm">Manage and track your active gym members</p>
        </div>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-bold text-white transition-all hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/10 cursor-pointer"
        >
          <UserPlus className="h-4.5 w-4.5" />
          Add Client
        </button>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search Bar */}
        <div className="sm:col-span-2 relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-sm"
          />
        </div>

        {/* Goal Filter */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Filter className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <select
            value={goalFilter}
            onChange={(e) => setGoalFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-10 text-slate-900 transition focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 appearance-none cursor-pointer shadow-sm"
          >
            <option value="All">All Goals</option>
            <option value="Fat Loss">Fat Loss</option>
            <option value="Muscle Gain">Muscle Gain</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Client List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center bg-white border border-slate-200">
          <Dumbbell className="h-12 w-12 text-slate-300 mx-auto stroke-[1.5]" />
          <h3 className="mt-4 text-lg font-bold text-slate-700">No Members Found</h3>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Try adjusting your search terms or filters, or add a new client to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <Link
              key={client.id}
              href={`/dashboard/clients/${client.id}`}
              className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 hover:border-emerald-500/30 transition-all duration-300 group flex flex-col justify-between hover:shadow-md shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg group-hover:text-emerald-600 transition-colors">
                      {client.name}
                    </h3>
                    <span className={`mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${
                      client.goal === 'Fat Loss' ? 'bg-amber-400/10 text-amber-800' :
                      client.goal === 'Muscle Gain' ? 'bg-emerald-400/10 text-emerald-800' :
                      'bg-blue-400/10 text-blue-800'
                    }`}>
                      {client.goal}
                    </span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{client.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Joined: {formatDate(client.joining_date)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                <span>Height: {client.height ? `${client.height} cm` : 'N/A'}</span>
                <span>Weight: {client.weight ? `${client.weight} kg` : 'N/A'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Centered Modal Popup for Adding Client */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300" onClick={() => setIsDrawerOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200/85 overflow-hidden flex flex-col max-h-[90vh] z-10 animate-fade-in">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Enroll New Client</h2>
                <p className="text-xs text-slate-500 mt-1 font-semibold">Fill in details to set up their coaching card</p>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddClientSubmit} className="flex-1 p-6 space-y-5 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Client Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ashu"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Phone */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 XXXXX XXXXX"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Age */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Age</label>
                      <input
                        type="number"
                        placeholder="24"
                        value={age}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') {
                            setAge('');
                            return;
                          }
                          const numVal = parseInt(val, 10);
                          if (numVal > 90) {
                            setAge('90');
                          } else if (numVal < 0) {
                            setAge('0');
                          } else {
                            setAge(val);
                          }
                        }}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Height */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Height (cm)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="175"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    {/* Weight */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="72.5"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    {/* Goal */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Primary Goal</label>
                      <select
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="Fat Loss">Fat Loss</option>
                        <option value="Muscle Gain">Muscle Gain</option>
                        <option value="Maintenance">Maintenance</option>
                      </select>
                    </div>

                    {/* Joining Date */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Joining Date</label>
                      <input
                        type="date"
                        required
                        value={joiningDate}
                        onChange={(e) => setJoiningDate(e.target.value)}
                        className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Medical Issues */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Medical History / Injuries</label>
                    <textarea
                      placeholder="e.g. Asthma, Lower back disc bulge, none"
                      value={medicalIssues}
                      onChange={(e) => setMedicalIssues(e.target.value)}
                      rows={2}
                      className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">General Coaching Notes</label>
                    <textarea
                      placeholder="Assessments, scheduling preferences, motivation style..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 px-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(false)}
                      className="w-1/3 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-2/3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        'Save Client Profile'
                      )}
                    </button>
                  </div>
                </form>

              </div>
            </div>
          )}
    </div>
  );
}

export default function ClientsPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500"></div>
      </div>
    }>
      <ClientsContent />
    </Suspense>
  );
}
