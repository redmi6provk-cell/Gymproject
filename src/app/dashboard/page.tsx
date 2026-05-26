'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Client, Measurement, TrainerNote } from '@/types';
import Link from 'next/link';
import { 
  Users, 
  Scale, 
  FileText, 
  Plus, 
  TrendingUp, 
  ChevronRight, 
  Calendar,
  Activity,
  AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalClients: number;
  recentClientsCount: number;
  latestMeasurementsCount: number;
  latestNotesCount: number;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalClients: 0,
    recentClientsCount: 0,
    latestMeasurementsCount: 0,
    latestNotesCount: 0
  });
  const [recentClients, setRecentClients] = useState<Client[]>([]);
  const [latestMeasurements, setLatestMeasurements] = useState<(Measurement & { client_name: string })[]>([]);
  const [latestNotes, setLatestNotes] = useState<(TrainerNote & { client_name: string })[]>([]);
  const [envWarning, setEnvWarning] = useState(false);

  useEffect(() => {
    // Check if Supabase keys are defined
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-project-id')) {
      setEnvWarning(true);
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch Clients
        const { data: clientsData, error: clientsError } = await supabase
          .from('clients')
          .select('*')
          .order('created_at', { ascending: false });

        if (clientsError) throw clientsError;
        const activeClients = clientsData || [];

        // 2. Fetch Measurements with client names
        const { data: measurementsData, error: measurementsError } = await supabase
          .from('measurements')
          .select('*, clients(name)')
          .order('date', { ascending: false })
          .limit(5);

        if (measurementsError) throw measurementsError;
        const formattedMeasurements = (measurementsData || []).map((m: any) => ({
          ...m,
          client_name: m.clients?.name || 'Unknown Client'
        }));

        // 3. Fetch Trainer Notes with client names
        const { data: notesData, error: notesError } = await supabase
          .from('trainer_notes')
          .select('*, clients(name)')
          .order('created_at', { ascending: false })
          .limit(5);

        if (notesError) throw notesError;
        const formattedNotes = (notesData || []).map((n: any) => ({
          ...n,
          client_name: n.clients?.name || 'Unknown Client'
        }));

        // Set states
        setStats({
          totalClients: activeClients.length,
          recentClientsCount: activeClients.filter(c => {
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            return new Date(c.created_at) > oneWeekAgo;
          }).length,
          latestMeasurementsCount: formattedMeasurements.length,
          latestNotesCount: formattedNotes.length
        });
        setRecentClients(activeClients.slice(0, 5));
        setLatestMeasurements(formattedMeasurements);
        setLatestNotes(formattedNotes);
        
      } catch (err: any) {
        console.error('Error fetching dashboard statistics:', err);
        toast.error('Could not load some dashboard tables. Ensure the database schema is applied in Supabase.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  if (envWarning) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Dashboard Overview</h1>
            <p className="text-slate-500 mt-1">Status of your fitness community</p>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 text-slate-700 shadow-sm">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-bold text-amber-800">Database Connection Required</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                To activate the system, you must connect it to a Supabase project. 
              </p>
              <ol className="mt-4 list-decimal list-inside space-y-2 text-sm text-slate-700">
                <li>Create a database project on <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-semibold">supabase.com</a>.</li>
                <li>Run the schema script in the SQL editor (find it at <Link href="file:///c:/Users/ashu/PROJECTS/Gym/supabase_schema.sql" className="text-emerald-600 hover:underline font-semibold">supabase_schema.sql</Link>).</li>
                <li>Create a <code className="text-emerald-600">.env.local</code> file at the root of this project and fill in your Supabase project API credentials:</li>
              </ol>
              <pre className="mt-3 p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header section (Hero Banner) */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-sm">
        {/* Background image overlay */}
        <div className="absolute inset-0 -z-10 bg-[url('/gym-bg.jpg')] bg-cover bg-center opacity-10 filter grayscale" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white/95 to-transparent" />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 mb-3">
            Console Active
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">Welcome Back, Coach</h1>
          <p className="text-slate-500 mt-1 text-sm max-w-md">Here is how your client progress and gym operations look today.</p>
        </div>
        
        <div className="relative flex-shrink-0">
          <Link
            href="/dashboard/clients?add=true"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 text-sm font-extrabold text-white transition-all hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/10"
          >
            <Plus className="h-4.5 w-4.5" />
            Add New Client
          </Link>
        </div>
      </div>

      {/* Grid of Stats */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white border border-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 */}
          <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 relative overflow-hidden group hover:border-emerald-500/30 transition-colors duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Clients</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-bold text-slate-950">{stats.totalClients}</span>
              {stats.recentClientsCount > 0 && (
                <span className="ml-2 flex items-center text-xs font-medium text-emerald-600">
                  <TrendingUp className="mr-0.5 h-3.5 w-3.5" />
                  +{stats.recentClientsCount} new this week
                </span>
              )}
            </div>
          </div>

          {/* Card 2 */}
          <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 relative overflow-hidden group hover:border-blue-500/30 transition-colors duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Logged Metrics</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                <Scale className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-bold text-slate-950">{stats.latestMeasurementsCount}</span>
              <span className="ml-2 text-xs text-slate-400 font-medium">recent inputs</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 relative overflow-hidden group hover:border-purple-500/30 transition-colors duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Trainer Notes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
                <FileText className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-bold text-slate-950">{stats.latestNotesCount}</span>
              <span className="ml-2 text-xs text-slate-400 font-medium">total observations</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 relative overflow-hidden group hover:border-teal-500/30 transition-colors duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Gym Status</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-lg font-bold text-slate-800">Console Active</span>
              <span className="ml-2 text-xs text-slate-400 font-medium">Connected</span>
            </div>
          </div>
        </div>
      )}

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent clients - 2 cols on large screen */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Recent Client Activity</h2>
            <Link 
              href="/dashboard/clients" 
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
            >
              View directory
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-white border border-slate-200" />
              ))}
            </div>
          ) : recentClients.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center bg-white border border-slate-200">
              <Users className="h-10 w-10 text-slate-400 mx-auto stroke-[1.5]" />
              <h3 className="mt-4 text-sm font-bold text-slate-700">No Clients Enrolled</h3>
              <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto">
                Start by registering your first student to unlock fitness tracking, plans, and measurement logs.
              </p>
              <Link
                href="/dashboard/clients?add=true"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition-colors"
              >
                Create Client Profile
              </Link>
            </div>
          ) : (
            <div className="glass-panel overflow-hidden rounded-2xl shadow-sm border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200/80">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Goal</th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/40">
                    {recentClients.map((client) => (
                      <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-bold text-slate-800">{client.name}</div>
                          <div className="text-xs text-slate-500">{client.phone}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            client.goal === 'Fat Loss' ? 'bg-amber-400/10 text-amber-700' :
                            client.goal === 'Muscle Gain' ? 'bg-emerald-400/10 text-emerald-700' :
                            'bg-blue-400/10 text-blue-700'
                          }`}>
                            {client.goal}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {formatDate(client.joining_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Link 
                            href={`/dashboard/clients/${client.id}`}
                            className="inline-flex items-center text-xs font-bold text-emerald-600 hover:text-emerald-700"
                          >
                            Profile
                            <ChevronRight className="h-3 w-3 ml-0.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Side panel: latest trainer notes & measurements */}
        <div className="space-y-6">
          {/* Section: Trainer Notes */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Latest Coach Notes</h2>
            
            {loading ? (
              <div className="h-44 animate-pulse rounded-xl bg-white border border-slate-200" />
            ) : latestNotes.length === 0 ? (
              <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 text-center text-slate-500 text-xs">
                No observations logged. Add trainer notes in client profiles.
              </div>
            ) : (
              <div className="space-y-3">
                {latestNotes.map((note) => (
                  <div key={note.id} className="glass-card rounded-xl p-4 bg-white border border-slate-200/80 hover:border-slate-350 transition-colors shadow-sm">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <Link 
                        href={`/dashboard/clients/${note.client_id}?tab=notes`}
                        className="font-bold text-emerald-600 hover:underline"
                      >
                        {note.client_name}
                      </Link>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                        <Calendar className="h-3 w-3" />
                        {formatDate(note.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {note.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Latest Measurements */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Recent Metrics</h2>

            {loading ? (
              <div className="h-44 animate-pulse rounded-xl bg-white border border-slate-200" />
            ) : latestMeasurements.length === 0 ? (
              <div className="glass-card rounded-2xl p-5 bg-white border border-slate-200/80 text-center text-slate-500 text-xs">
                No measurements logged yet.
              </div>
            ) : (
              <div className="space-y-3">
                {latestMeasurements.map((m) => (
                  <div key={m.id} className="glass-card rounded-xl p-3.5 bg-white border border-slate-200/80 flex items-center justify-between shadow-sm">
                    <div>
                      <Link 
                        href={`/dashboard/clients/${m.client_id}?tab=measurements`}
                        className="text-xs font-bold text-slate-800 hover:text-emerald-600 hover:underline"
                      >
                        {m.client_name}
                      </Link>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-semibold">
                        Log: {formatDate(m.date)}
                      </p>
                    </div>
                    <div className="flex gap-3 text-right">
                      {m.weight && (
                        <div>
                          <div className="text-xs font-extrabold text-slate-900">{m.weight} kg</div>
                          <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Weight</div>
                        </div>
                      )}
                      {m.body_fat && (
                        <div>
                          <div className="text-xs font-extrabold text-emerald-600">{m.body_fat}%</div>
                          <div className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Fat %</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
