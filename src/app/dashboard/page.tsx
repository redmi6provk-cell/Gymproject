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
            <h1 className="text-3xl font-black tracking-tight text-slate-950">Dashboard Overview</h1>
            <p className="text-slate-500 mt-1 font-bold">Status of your fitness community</p>
          </div>
        </div>

        <div className="rounded-2xl border-[3px] border-slate-950 bg-amber-100 p-6 text-slate-950 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-6 w-6 text-amber-800 flex-shrink-0 mt-0.5 stroke-[2.5]" />
            <div>
              <h3 className="text-lg font-black text-amber-950">Database Connection Required</h3>
              <p className="mt-2 text-sm text-slate-800 leading-relaxed font-semibold">
                To activate the system, you must connect it to a Supabase project. 
              </p>
              <ol className="mt-4 list-decimal list-inside space-y-2 text-sm text-slate-800 font-bold">
                <li>Create a database project on <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:underline font-extrabold">supabase.com</a>.</li>
                <li>Run the schema script in the SQL editor (find it at <Link href="file:///c:/Users/ashu/PROJECTS/Gym/supabase_schema.sql" className="text-rose-600 hover:underline font-extrabold">supabase_schema.sql</Link>).</li>
                <li>Create a <code className="text-rose-655 bg-rose-50 px-1 py-0.5 rounded border border-rose-200">.env.local</code> file at the root of this project and fill in your Supabase project API credentials:</li>
              </ol>
              <pre className="mt-3 p-3 bg-slate-900 border-2 border-slate-950 rounded-xl text-xs text-slate-200 overflow-x-auto font-mono shadow-[2.5px_2.5px_0px_0px_#000]">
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
      <div className="brutal-panel relative overflow-hidden p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        {/* Background image overlay */}
        <div className="absolute inset-0 -z-10 bg-[url('/gym-bg.jpg')] bg-cover bg-center opacity-10 filter grayscale" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white/95 to-transparent" />

        <div className="relative">
          <span className="brutal-badge bg-rose-500 text-white text-[10px] mb-3">
            Console Active
          </span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-950">Welcome Back, Coach</h1>
          <p className="text-slate-655 mt-1 text-sm font-semibold max-w-md">Here is how your client progress and gym operations look today.</p>
        </div>
        
        <div className="relative flex-shrink-0">
          <Link
            href="/dashboard/clients?add=true"
            className="brutal-btn-primary px-5 py-3 text-sm gap-2"
          >
            <Plus className="h-4.5 w-4.5 stroke-[2.5]" />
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
          <div className="brutal-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Total Clients</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#0f172a]">
                <Users className="h-5 w-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-slate-950">{stats.totalClients}</span>
              {stats.recentClientsCount > 0 && (
                <span className="ml-2 flex items-center text-xs font-black text-rose-600">
                  <TrendingUp className="mr-0.5 h-3.5 w-3.5 stroke-[2.5]" />
                  +{stats.recentClientsCount} this week
                </span>
              )}
            </div>
          </div>

          {/* Card 2 */}
          <div className="brutal-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Logged Metrics</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#0f172a]">
                <Scale className="h-5 w-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-slate-950">{stats.latestMeasurementsCount}</span>
              <span className="ml-2 text-xs text-slate-500 font-extrabold uppercase tracking-wider">recent inputs</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="brutal-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Trainer Notes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#0f172a]">
                <FileText className="h-5 w-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-slate-950">{stats.latestNotesCount}</span>
              <span className="ml-2 text-xs text-slate-500 font-extrabold uppercase tracking-wider">observations</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="brutal-card p-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Gym Status</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#0f172a]">
                <Activity className="h-5 w-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline">
              <span className="text-lg font-black text-rose-600 uppercase tracking-wide">Active</span>
              <span className="ml-2 text-xs text-slate-550 font-bold uppercase tracking-wider">Connected</span>
            </div>
          </div>
        </div>
      )}

      {/* Main grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent clients - 2 cols on large screen */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-950">Recent Client Activity</h2>
            <Link 
              href="/dashboard/clients" 
              className="text-xs font-extrabold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 transition-colors"
            >
              View directory
              <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-white border border-slate-200" />
              ))}
            </div>
          ) : recentClients.length === 0 ? (
            <div className="brutal-panel p-8 text-center">
              <Users className="h-10 w-10 text-slate-400 mx-auto stroke-[2]" />
              <h3 className="mt-4 text-sm font-black text-slate-950">No Clients Enrolled</h3>
              <p className="mt-2 text-xs text-slate-600 font-semibold max-w-sm mx-auto">
                Start by registering your first student to unlock fitness tracking, plans, and measurement logs.
              </p>
              <Link
                href="/dashboard/clients?add=true"
                className="mt-4 brutal-btn-primary px-4 py-2 text-xs gap-2"
              >
                Create Client Profile
              </Link>
            </div>
          ) : (
            <div className="brutal-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y-2 divide-slate-950">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Client</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Goal</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Joined</th>
                      <th className="px-6 py-4 text-right text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-slate-150">
                    {recentClients.map((client) => (
                      <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-extrabold text-slate-950">{client.name}</div>
                          <div className="text-xs text-slate-500 font-bold">{client.phone}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border-2 border-slate-950 ${
                            client.goal === 'Fat Loss' ? 'bg-amber-300 text-slate-950' :
                            client.goal === 'Muscle Gain' ? 'bg-rose-300 text-slate-950' :
                            'bg-blue-300 text-slate-950'
                          }`}>
                            {client.goal}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-bold">
                          {formatDate(client.joining_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <Link 
                            href={`/dashboard/clients/${client.id}`}
                            className="inline-flex items-center text-xs font-black text-rose-650 hover:underline hover:text-rose-700"
                          >
                            Profile
                            <ChevronRight className="h-3.5 w-3.5 ml-0.5 stroke-[2.5]" />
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
            <h2 className="text-xl font-black text-slate-950">Latest Coach Notes</h2>
            
            {loading ? (
              <div className="h-44 animate-pulse rounded-xl bg-white border border-slate-200" />
            ) : latestNotes.length === 0 ? (
              <div className="brutal-card p-5 text-center text-slate-600 text-xs font-bold bg-white">
                No observations logged. Add trainer notes in client profiles.
              </div>
            ) : (
              <div className="space-y-4">
                {latestNotes.map((note) => (
                  <div key={note.id} className="brutal-card p-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <Link 
                        href={`/dashboard/clients/${note.client_id}?tab=notes`}
                        className="font-extrabold text-rose-600 hover:underline"
                      >
                        {note.client_name}
                      </Link>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 font-bold">
                        <Calendar className="h-3.5 w-3.5 stroke-[2]" />
                        {formatDate(note.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-750 font-medium line-clamp-2 leading-relaxed">
                      {note.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Latest Measurements */}
          <div className="space-y-4">
            <h2 className="text-xl font-black text-slate-950">Recent Metrics</h2>

            {loading ? (
              <div className="h-44 animate-pulse rounded-xl bg-white border border-slate-200" />
            ) : latestMeasurements.length === 0 ? (
              <div className="brutal-card p-5 text-center text-slate-600 text-xs font-bold bg-white">
                No measurements logged yet.
              </div>
            ) : (
              <div className="space-y-4">
                {latestMeasurements.map((m) => (
                  <div key={m.id} className="brutal-card p-3.5 flex items-center justify-between">
                    <div>
                      <Link 
                        href={`/dashboard/clients/${m.client_id}?tab=measurements`}
                        className="text-xs font-extrabold text-slate-950 hover:text-rose-600 hover:underline"
                      >
                        {m.client_name}
                      </Link>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-bold">
                        Log: {formatDate(m.date)}
                      </p>
                    </div>
                    <div className="flex gap-3 text-right">
                      {m.weight && (
                        <div>
                          <div className="text-xs font-black text-slate-950">{m.weight} kg</div>
                          <div className="text-[9px] text-slate-450 uppercase tracking-wider font-extrabold">Weight</div>
                        </div>
                      )}
                      {m.body_fat && (
                        <div>
                          <div className="text-xs font-black text-rose-600">{m.body_fat}%</div>
                          <div className="text-[9px] text-slate-450 uppercase tracking-wider font-extrabold">Fat %</div>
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
