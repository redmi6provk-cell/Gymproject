'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Client, Measurement, ProgressPhoto, WorkoutPlan, DietPlan, TrainerNote } from '@/types';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Scale, 
  Image as ImageIcon, 
  Dumbbell, 
  Apple, 
  FileText, 
  Phone, 
  Calendar, 
  Plus, 
  Trash2, 
  Edit3, 
  Sparkles,
  ArrowLeft,
  X,
  Upload,
  CheckCircle,
  Link as LinkIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ClientProfileClient({ id }: { id: string }) {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Lists
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [notes, setNotes] = useState<TrainerNote[]>([]);

  // Modals / Edit states
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAddMeasurementOpen, setIsAddMeasurementOpen] = useState(false);
  
  // Edit Profile Form state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editGender, setEditGender] = useState('Male');
  const [editHeight, setEditHeight] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [editGoal, setEditGoal] = useState('Fat Loss');
  const [editMedicalIssues, setEditMedicalIssues] = useState('');
  const [editNotes, setEditNotes] = useState('');
  
  // Add Measurement Form state
  const [measWeight, setMeasWeight] = useState('');
  const [measBodyFat, setMeasBodyFat] = useState('');
  const [measChest, setMeasChest] = useState('');
  const [measWaist, setMeasWaist] = useState('');
  const [measArms, setMeasArms] = useState('');
  const [measThigh, setMeasThigh] = useState('');
  const [measDate, setMeasDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Add Photo Form state
  const [photoType, setPhotoType] = useState<'front' | 'side' | 'back'>('front');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoInputMode, setPhotoInputMode] = useState<'file' | 'url'>('file');

  // Diet Plan state
  const [dietMeal1, setDietMeal1] = useState('');
  const [dietMeal2, setDietMeal2] = useState('');
  const [dietMeal3, setDietMeal3] = useState('');
  const [dietProtein, setDietProtein] = useState('');
  const [dietCalories, setDietCalories] = useState('');
  const [dietSaving, setDietSaving] = useState(false);

  // Workout state
  const [activeDay, setActiveDay] = useState('Monday');
  const [isEditingWorkout, setIsEditingWorkout] = useState(false);
  const [editedDayWorkouts, setEditedDayWorkouts] = useState<Partial<WorkoutPlan>[]>([]);

  // Notes state
  const [newNote, setNewNote] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Fetch client details and related lists
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Client Profile
      const { data: clientData, error: clientErr } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (clientErr) throw clientErr;
      setClient(clientData);

      // Populate edit profile inputs
      setEditName(clientData.name);
      setEditPhone(clientData.phone);
      setEditAge(clientData.age?.toString() || '');
      setEditGender(clientData.gender || 'Male');
      setEditHeight(clientData.height?.toString() || '');
      setEditWeight(clientData.weight?.toString() || '');
      setEditGoal(clientData.goal || 'Fat Loss');
      setEditMedicalIssues(clientData.medical_issues || '');
      setEditNotes(clientData.notes || '');

      // 2. Fetch Measurements
      const { data: measData } = await supabase
        .from('measurements')
        .select('*')
        .eq('client_id', id)
        .order('date', { ascending: true });
      setMeasurements(measData || []);

      // 3. Fetch Photos
      const { data: photoData } = await supabase
        .from('progress_photos')
        .select('*')
        .eq('client_id', id)
        .order('uploaded_at', { ascending: false });
      setPhotos(photoData || []);

      // 4. Fetch Workouts
      const { data: wPlans } = await supabase
        .from('workout_plans')
        .select('*')
        .eq('client_id', id);
      setWorkoutPlans(wPlans || []);

      // 5. Fetch Diet
      const { data: dPlan } = await supabase
        .from('diet_plans')
        .select('*')
        .eq('client_id', id)
        .maybeSingle();
      
      if (dPlan) {
        setDietPlan(dPlan);
        setDietMeal1(dPlan.meal_1 || '');
        setDietMeal2(dPlan.meal_2 || '');
        setDietMeal3(dPlan.meal_3 || '');
        setDietProtein(dPlan.protein_target?.toString() || '');
        setDietCalories(dPlan.calories?.toString() || '');
      } else {
        setDietPlan(null);
      }

      // 6. Fetch Trainer Notes
      const { data: notesData } = await supabase
        .from('trainer_notes')
        .select('*')
        .eq('client_id', id)
        .order('created_at', { ascending: false });
      setNotes(notesData || []);

    } catch (err: any) {
      console.error('Error fetching client details:', err);
      toast.error('Could not find client profile.');
      router.push('/dashboard/clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setIsMounted(true);
  }, [id]);

  // Profile Actions
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('clients')
        .update({
          name: editName,
          phone: editPhone,
          age: editAge ? parseInt(editAge) : null,
          gender: editGender,
          height: editHeight ? parseFloat(editHeight) : null,
          weight: editWeight ? parseFloat(editWeight) : null,
          goal: editGoal,
          medical_issues: editMedicalIssues || null,
          notes: editNotes || null
        })
        .eq('id', id);

      if (error) throw error;
      toast.success('Profile updated successfully!');
      setIsEditProfileOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Error updating profile');
    }
  };

  const handleDeleteClient = async () => {
    if (confirm(`Are you sure you want to permanently delete client profile: ${client?.name}? This action cannot be undone.`)) {
      try {
        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (error) throw error;
        toast.success('Client profile deleted');
        router.push('/dashboard/clients');
      } catch (err: any) {
        toast.error(err.message || 'Error deleting client');
      }
    }
  };

  // BMI Calculation
  const calculateBMI = () => {
    if (!client?.weight || !client?.height) return null;
    const heightInMeters = client.height / 100;
    const bmi = client.weight / (heightInMeters * heightInMeters);
    
    let status = 'Normal';
    let color = 'text-emerald-600';
    if (bmi < 18.5) {
      status = 'Underweight';
      color = 'text-blue-600';
    } else if (bmi >= 25 && bmi < 30) {
      status = 'Overweight';
      color = 'text-amber-600';
    } else if (bmi >= 30) {
      status = 'Obese';
      color = 'text-rose-600';
    }
    
    return { value: bmi.toFixed(1), status, color };
  };

  // Measurement Actions
  const handleAddMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!measWeight) {
      toast.error('Weight is required');
      return;
    }
    try {
      const { error } = await supabase.from('measurements').insert({
        client_id: id,
        date: measDate,
        weight: parseFloat(measWeight),
        body_fat: measBodyFat ? parseFloat(measBodyFat) : null,
        chest: measChest ? parseFloat(measChest) : null,
        waist: measWaist ? parseFloat(measWaist) : null,
        arms: measArms ? parseFloat(measArms) : null,
        thigh: measThigh ? parseFloat(measThigh) : null
      });

      if (error) throw error;
      toast.success('Measurement logged successfully!');
      setIsAddMeasurementOpen(false);
      
      // Reset fields
      setMeasWeight('');
      setMeasBodyFat('');
      setMeasChest('');
      setMeasWaist('');
      setMeasArms('');
      setMeasThigh('');
      
      // Update weight in clients table to keep profile in sync
      await supabase.from('clients').update({ weight: parseFloat(measWeight) }).eq('id', id);

      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Error logging measurement');
    }
  };

  const handleDeleteMeasurement = async (measId: string) => {
    if (confirm('Delete this measurement entry?')) {
      try {
        const { error } = await supabase.from('measurements').delete().eq('id', measId);
        if (error) throw error;
        toast.success('Entry deleted');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete entry');
      }
    }
  };

  // Progress Photos Actions
  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (photoInputMode === 'url') {
      if (!photoUrlInput) {
        toast.error('Please input image URL');
        return;
      }
      setPhotoUploading(true);
      try {
        const { error } = await supabase.from('progress_photos').insert({
          client_id: id,
          image_url: photoUrlInput,
          photo_type: photoType
        });
        if (error) throw error;
        toast.success('Photo added!');
        setPhotoUrlInput('');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to add image link');
      } finally {
        setPhotoUploading(false);
      }
      return;
    }

    if (!photoFile) {
      toast.error('Please choose a photo to upload');
      return;
    }

    setPhotoUploading(true);
    try {
      const fileExt = photoFile.name.split('.').pop();
      const fileName = `${id}/${Date.now()}_${photoType}.${fileExt}`;
      
      const { data, error: uploadError } = await supabase.storage
        .from('progress-photos')
        .upload(fileName, photoFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw new Error('Supabase Storage bucket "progress-photos" not initialized or connection failed. Try the URL Paste mode.');
      }

      const { data: { publicUrl } } = supabase.storage
        .from('progress-photos')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('progress_photos').insert({
        client_id: id,
        image_url: publicUrl,
        photo_type: photoType
      });

      if (dbError) throw dbError;

      toast.success('Progress photo uploaded successfully!');
      setPhotoFile(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string, imageUrl: string) => {
    if (confirm('Permanently delete progress image?')) {
      try {
        const { error: dbError } = await supabase.from('progress_photos').delete().eq('id', photoId);
        if (dbError) throw dbError;
        
        if (imageUrl.includes('/progress-photos/')) {
          const pathParts = imageUrl.split('/progress-photos/');
          if (pathParts[1]) {
            const filePath = decodeURIComponent(pathParts[1]);
            await supabase.storage.from('progress-photos').remove([filePath]);
          }
        }

        toast.success('Photo removed');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete image');
      }
    }
  };

  // Workout Actions
  const handleEditWorkoutStart = () => {
    const currentDayWorkouts = workoutPlans.filter(w => w.day_name === activeDay);
    setEditedDayWorkouts(currentDayWorkouts.map(w => ({ ...w })));
    setIsEditingWorkout(true);
  };

  const handleAddWorkoutRow = () => {
    setEditedDayWorkouts([
      ...editedDayWorkouts,
      {
        day_name: activeDay,
        exercise_name: '',
        sets: 3,
        reps: '12',
        cardio: ''
      }
    ]);
  };

  const handleRemoveWorkoutRow = (index: number) => {
    setEditedDayWorkouts(editedDayWorkouts.filter((_, i) => i !== index));
  };

  const handleWorkoutFieldChange = (index: number, field: string, value: any) => {
    const updated = [...editedDayWorkouts];
    updated[index] = { ...updated[index], [field]: value };
    setEditedDayWorkouts(updated);
  };

  const handleSaveWorkout = async () => {
    const invalid = editedDayWorkouts.some(w => !w.exercise_name?.trim());
    if (invalid) {
      toast.error('All exercises must have a name');
      return;
    }

    try {
      setLoading(true);
      const { error: deleteError } = await supabase
        .from('workout_plans')
        .delete()
        .eq('client_id', id)
        .eq('day_name', activeDay);

      if (deleteError) throw deleteError;

      if (editedDayWorkouts.length > 0) {
        const insertRows = editedDayWorkouts.map(w => ({
          client_id: id,
          day_name: activeDay,
          exercise_name: w.exercise_name || '',
          sets: w.sets || null,
          reps: w.reps || null,
          cardio: w.cardio || null
        }));

        const { error: insertError } = await supabase
          .from('workout_plans')
          .insert(insertRows);

        if (insertError) throw insertError;
      }

      toast.success(`Workout routine for ${activeDay} updated!`);
      setIsEditingWorkout(false);
      fetchData();
    } catch (err: any) {
      toast.error('Failed to save workout routine');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Diet Plan Actions
  const handleSaveDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    setDietSaving(true);
    try {
      const payload = {
        client_id: id,
        meal_1: dietMeal1 || null,
        meal_2: dietMeal2 || null,
        meal_3: dietMeal3 || null,
        protein_target: dietProtein ? parseInt(dietProtein) : null,
        calories: dietCalories ? parseInt(dietCalories) : null
      };

      if (dietPlan) {
        const { error } = await supabase
          .from('diet_plans')
          .update(payload)
          .eq('id', dietPlan.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('diet_plans')
          .insert(payload);
        if (error) throw error;
      }

      toast.success('Diet plan saved successfully!');
      fetchData();
    } catch (err: any) {
      toast.error('Error saving diet plan');
      console.error(err);
    } finally {
      setDietSaving(false);
    }
  };

  // Trainer Notes Actions
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const { error } = await supabase.from('trainer_notes').insert({
        client_id: id,
        note: newNote.trim()
      });

      if (error) throw error;
      toast.success('Note added');
      setNewNote('');
      fetchData();
    } catch (err: any) {
      toast.error('Failed to add note');
    }
  };

  const handleEditNoteStart = (noteId: string, noteText: string) => {
    setEditingNoteId(noteId);
    setEditingNoteText(noteText);
  };

  const handleSaveNoteEdit = async () => {
    if (!editingNoteText.trim()) return;
    try {
      const { error } = await supabase
        .from('trainer_notes')
        .update({ note: editingNoteText.trim() })
        .eq('id', editingNoteId);

      if (error) throw error;
      toast.success('Note updated');
      setEditingNoteId(null);
      fetchData();
    } catch (err: any) {
      toast.error('Failed to edit note');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (confirm('Delete this note?')) {
      try {
        const { error } = await supabase.from('trainer_notes').delete().eq('id', noteId);
        if (error) throw error;
        toast.success('Note deleted');
        fetchData();
      } catch (err: any) {
        toast.error('Failed to delete note');
      }
    }
  };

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

  const formatTime = (timeStr: string) => {
    try {
      return new Date(timeStr).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  if (loading && !client) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-20 text-slate-500">
        Client not found. <Link href="/dashboard/clients" className="text-emerald-600 hover:underline font-semibold">Go back</Link>
      </div>
    );
  }

  const bmiDetails = calculateBMI();

  const chartData = measurements.map(m => ({
    dateStr: formatDate(m.date),
    Weight: m.weight,
    Fat: m.body_fat
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner Navigation */}
      <div>
        <Link 
          href="/dashboard/clients" 
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-emerald-600 gap-1.5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
      </div>

      {/* Profile Header */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 text-emerald-600">
            <User className="h-8 w-8 stroke-[1.5]" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{client.name}</h1>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                client.goal === 'Fat Loss' ? 'bg-amber-400/10 text-amber-800' :
                client.goal === 'Muscle Gain' ? 'bg-emerald-400/10 text-emerald-800' :
                'bg-blue-400/10 text-blue-800'
              }`}>
                {client.goal}
              </span>
            </div>
            
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {client.phone}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Joined: {formatDate(client.joining_date)}
              </span>
              {client.age && (
                <span>Age: {client.age} yrs ({client.gender})</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-sm cursor-pointer"
          >
            <Edit3 className="h-4 w-4" />
            Edit Profile
          </button>
          <button
            onClick={handleDeleteClient}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition shadow-sm cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-slate-200 overflow-x-auto flex gap-4 scrollbar-none">
        {[
          { id: 'details', label: 'Details', icon: User },
          { id: 'measurements', label: 'Measurements', icon: Scale },
          { id: 'photos', label: 'Progress Photos', icon: ImageIcon },
          { id: 'workout', label: 'Workout Plan', icon: Dumbbell },
          { id: 'diet', label: 'Diet Plan', icon: Apple },
          { id: 'notes', label: 'Trainer Notes', icon: FileText }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 pb-3.5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'border-emerald-500 text-emerald-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <tab.icon className="h-4.5 w-4.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="min-h-[400px]">
        {/* DETAILS TAB */}
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {/* Profile Bio */}
              <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald-600" />
                  Assessment Bio
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Height</span>
                    <p className="mt-1 font-bold text-slate-900 text-base">
                      {client.height ? `${client.height} cm` : 'Not recorded'}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Weight</span>
                    <p className="mt-1 font-bold text-slate-900 text-base">
                      {client.weight ? `${client.weight} kg` : 'Not recorded'}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trainer Observation / Coaching Card</h4>
                  <p className="mt-2 text-sm text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-4 leading-relaxed whitespace-pre-line min-h-[80px]">
                    {client.notes || "No initial coaching card notes recorded. Update profile to add details."}
                  </p>
                </div>
              </div>

              {/* Medical Injuries */}
              <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
                <h3 className="text-lg font-bold text-rose-600">Medical History & Injuries</h3>
                <p className="text-sm text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-4 leading-relaxed whitespace-pre-line min-h-[60px]">
                  {client.medical_issues || "No recorded injury reports or physical issues."}
                </p>
              </div>
            </div>

            {/* Sidebar Details (BMI, etc.) */}
            <div className="space-y-6">
              {/* BMI Card */}
              <div className="glass-card rounded-2xl p-6 border border-slate-200 bg-white text-center space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">BMI Calculator</h3>
                {bmiDetails ? (
                  <div className="space-y-2">
                    <div className="text-5xl font-extrabold text-slate-900 tracking-tight">
                      {bmiDetails.value}
                    </div>
                    <div className={`text-sm font-bold tracking-wide uppercase ${bmiDetails.color}`}>
                      {bmiDetails.status}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed px-2 font-medium">
                      BMI is calculated using height ({client.height}cm) and current weight ({client.weight}kg).
                    </p>
                  </div>
                ) : (
                  <div className="text-slate-400 text-xs py-4 font-semibold">
                    Please specify height and weight in profile to compute BMI index.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MEASUREMENTS TAB */}
        {activeTab === 'measurements' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Body Measurement Progress</h3>
              <button
                onClick={() => setIsAddMeasurementOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-250 px-4 py-2 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer shadow-sm"
              >
                <Plus className="h-4 w-4" />
                Add Entry
              </button>
            </div>

            {/* Measurements Line Chart */}
            {isMounted && chartData.length > 0 && (
              <div className="glass-panel rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
                <h4 className="text-sm font-semibold text-slate-500 mb-4 uppercase tracking-wider font-bold">Weight & Fat Trends</h4>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="dateStr" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip 
                        contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px' }}
                        labelClassName="text-slate-900 font-bold text-xs"
                      />
                      <Line type="monotone" dataKey="Weight" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} name="Weight (kg)" />
                      <Line type="monotone" dataKey="Fat" stroke="#f59e0b" strokeWidth={2.5} activeDot={{ r: 6 }} name="Body Fat %" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* History Table */}
            {measurements.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center text-slate-400 text-sm bg-white border border-slate-200 shadow-sm font-semibold">
                No logs recorded yet. Create one using the &quot;Add Entry&quot; button.
              </div>
            ) : (
              <div className="glass-panel overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50/50">
                      <tr>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Weight</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Chest</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Waist</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Arms</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Thigh</th>
                        <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Body Fat</th>
                        <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...measurements].reverse().map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">
                            {formatDate(m.date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {m.weight ? `${m.weight} kg` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {m.chest ? `${m.chest} in` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {m.waist ? `${m.waist} in` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {m.arms ? `${m.arms} in` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                            {m.thigh ? `${m.thigh} in` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">
                            {m.body_fat ? `${m.body_fat}%` : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                            <button
                              onClick={() => handleDeleteMeasurement(m.id)}
                              className="text-slate-400 hover:text-rose-600 transition cursor-pointer p-1"
                              title="Delete log"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROGRESS PHOTOS TAB */}
        {activeTab === 'photos' && (
          <div className="space-y-6">
            {/* Upload Section */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white space-y-4 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">Log Progress Photo</h3>
              
              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Photo Type */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Angle View</label>
                    <select
                      value={photoType}
                      onChange={(e) => setPhotoType(e.target.value as any)}
                      className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="front">Front View</option>
                      <option value="side">Side View</option>
                      <option value="back">Back View</option>
                    </select>
                  </div>

                  {/* Input Mode Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Method</label>
                    <div className="mt-2 flex border border-slate-200 rounded-xl bg-slate-50 p-1">
                      <button
                        type="button"
                        onClick={() => setPhotoInputMode('file')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          photoInputMode === 'file' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        File Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoInputMode('url')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          photoInputMode === 'url' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        Paste URL
                      </button>
                    </div>
                  </div>

                  {/* Image Selector Field */}
                  <div className="sm:col-span-1 flex flex-col justify-end">
                    {photoInputMode === 'file' ? (
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                          className="hidden"
                          id="photo-file-upload"
                        />
                        <label
                          htmlFor="photo-file-upload"
                          className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 py-2.5 px-4 text-xs font-bold text-slate-500 hover:text-slate-700 hover:border-emerald-500 cursor-pointer transition"
                        >
                          <Upload className="h-4.5 w-4.5 text-slate-400" />
                          {photoFile ? photoFile.name : 'Select Image File'}
                        </label>
                      </div>
                    ) : (
                      <input
                        type="url"
                        placeholder="https://example.com/photo.jpg"
                        value={photoUrlInput}
                        onChange={(e) => setPhotoUrlInput(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={photoUploading}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-xs font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    {photoUploading ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Upload Image
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Photos Grid */}
            {photos.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center text-slate-400 bg-white border border-slate-200 shadow-sm font-semibold text-sm">
                No transformation photos added yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map((p) => (
                  <div key={p.id} className="glass-panel overflow-hidden rounded-2xl border border-slate-200 bg-white group relative shadow-sm">
                    <div className="aspect-[3/4] relative overflow-hidden bg-slate-100 flex items-center justify-center">
                      <img 
                        src={p.image_url} 
                        alt={`${p.photo_type} view`}
                        className="object-cover w-full h-full group-hover:scale-103 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest">{p.photo_type}</span>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-bold">{formatDate(p.uploaded_at)}</p>
                      </div>
                      <button
                        onClick={() => handleDeletePhoto(p.id, p.image_url)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete photo"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WORKOUT TAB */}
        {activeTab === 'workout' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Day selection */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-200">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <button
                    key={day}
                    onClick={() => {
                      if (isEditingWorkout) {
                        if (confirm('Discard unsaved workout edits?')) {
                          setIsEditingWorkout(false);
                          setActiveDay(day);
                        }
                      } else {
                        setActiveDay(day);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activeDay === day 
                        ? 'bg-slate-200 text-emerald-700 border border-slate-300 shadow-sm font-bold' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {day.substring(0, 3)}
                  </button>
                ))}
              </div>

              {!isEditingWorkout && (
                <button
                  onClick={handleEditWorkoutStart}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer self-end sm:self-auto shadow-sm"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Routine
                </button>
              )}
            </div>

            {isEditingWorkout ? (
              // Workout Plan EDIT MODE
              <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">Modify {activeDay} Routine</h4>
                  <button
                    type="button"
                    onClick={handleAddWorkoutRow}
                    className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Exercise
                  </button>
                </div>

                {editedDayWorkouts.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl font-semibold">
                    No exercises. Click &quot;Add Exercise&quot; to begin building.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {editedDayWorkouts.map((row, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 border border-slate-100 rounded-xl p-4 relative group">
                        
                        {/* Exercise Name */}
                        <div className="sm:col-span-5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Exercise Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Incline Bench Press"
                            value={row.exercise_name || ''}
                            onChange={(e) => handleWorkoutFieldChange(index, 'exercise_name', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        {/* Sets */}
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sets</label>
                          <input
                            type="number"
                            placeholder="3"
                            value={row.sets ?? ''}
                            onChange={(e) => handleWorkoutFieldChange(index, 'sets', e.target.value ? parseInt(e.target.value) : null)}
                            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        {/* Reps */}
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reps</label>
                          <input
                            type="text"
                            placeholder="e.g. 10-12"
                            value={row.reps || ''}
                            onChange={(e) => handleWorkoutFieldChange(index, 'reps', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        {/* Cardio */}
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cardio / Extra</label>
                          <input
                            type="text"
                            placeholder="e.g. 10 mins"
                            value={row.cardio || ''}
                            onChange={(e) => handleWorkoutFieldChange(index, 'cardio', e.target.value)}
                            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                          />
                        </div>

                        {/* Delete row */}
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveWorkoutRow(index)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditingWorkout(false)}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveWorkout}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-xs font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition cursor-pointer shadow-sm"
                  >
                    Save Program
                  </button>
                </div>
              </div>
            ) : (
              // Workout Plan LIST VIEW
              <div>
                {workoutPlans.filter(w => w.day_name === activeDay).length === 0 ? (
                  <div className="glass-card rounded-2xl p-12 text-center text-slate-400 bg-white border border-slate-200 shadow-sm text-sm font-semibold">
                    No exercises assigned for {activeDay}. Click &quot;Edit Routine&quot; to define workout items.
                  </div>
                ) : (
                  <div className="glass-panel overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-slate-100">
                      <thead className="bg-slate-50/50">
                        <tr>
                          <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Exercise</th>
                          <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Sets</th>
                          <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Reps</th>
                          <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Cardio / Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {workoutPlans
                          .filter(w => w.day_name === activeDay)
                          .map((w) => (
                            <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                {w.exercise_name}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                {w.sets || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                {w.reps || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 italic">
                                {w.cardio || '-'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* DIET TAB */}
        {activeTab === 'diet' && (
          <div className="glass-panel rounded-2xl p-6 border border-slate-200 bg-white shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Nutrition & Meal Targets</h3>

            <form onSubmit={handleSaveDiet} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
                {/* Calories Target */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Calories (kcal)</label>
                  <input
                    type="number"
                    placeholder="2200"
                    value={dietCalories}
                    onChange={(e) => setDietCalories(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Protein Target */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Protein (grams)</label>
                  <input
                    type="number"
                    placeholder="150"
                    value={dietProtein}
                    onChange={(e) => setDietProtein(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Meals */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Meal 1 (Breakfast / Post-workout)</label>
                  <textarea
                    placeholder="e.g. 4 egg whites, 2 whole eggs, 60g oats, 1 scoop whey"
                    value={dietMeal1}
                    onChange={(e) => setDietMeal1(e.target.value)}
                    rows={2}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Meal 2 (Lunch)</label>
                  <textarea
                    placeholder="e.g. 150g grilled chicken breast, 100g white rice, steamed broccoli"
                    value={dietMeal2}
                    onChange={(e) => setDietMeal2(e.target.value)}
                    rows={2}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Meal 3 (Dinner)</label>
                  <textarea
                    placeholder="e.g. 150g paneer or fish, green salad, 1 roti"
                    value={dietMeal3}
                    onChange={(e) => setDietMeal3(e.target.value)}
                    rows={2}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={dietSaving}
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-xs font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  {dietSaving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Save Nutrition Plan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            {/* Note creation */}
            <div className="glass-panel rounded-2xl p-5 border border-slate-200 bg-white shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Add Trainer Note</h3>
              <form onSubmit={handleAddNote} className="flex gap-3 items-end">
                <div className="flex-grow">
                  <textarea
                    placeholder="Record compliance, behavioral shifts, session difficulty, etc..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={2}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-xs text-slate-950 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3.5 text-xs font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition cursor-pointer shadow-sm"
                >
                  Post Note
                </button>
              </form>
            </div>

            {/* Note Timeline */}
            {notes.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center text-slate-400 bg-white border border-slate-200 shadow-sm text-sm font-semibold">
                No coaching notes posted yet.
              </div>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <div key={note.id} className="glass-card rounded-2xl p-5 border border-slate-200 bg-white flex flex-col justify-between hover:border-slate-300 transition duration-200 shadow-sm">
                    {editingNoteId === note.id ? (
                      <div className="space-y-3">
                        <textarea
                          value={editingNoteText}
                          onChange={(e) => setEditingNoteText(e.target.value)}
                          rows={3}
                          className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setEditingNoteId(null)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleSaveNoteEdit}
                            className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 transition cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between text-xs text-slate-400 font-bold mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(note.created_at)} at {formatTime(note.created_at)}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditNoteStart(note.id, note.note)}
                              className="text-slate-400 hover:text-emerald-600 transition cursor-pointer p-0.5"
                              title="Edit note"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              className="text-slate-400 hover:text-rose-600 transition cursor-pointer p-0.5"
                              title="Delete note"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-medium">
                          {note.note}
                        </p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsEditProfileOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-white rounded-2xl p-6 border border-slate-200 max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h2 className="text-xl font-bold text-slate-900">Edit Client Profile</h2>
              <button onClick={() => setIsEditProfileOpen(false)} className="text-slate-400 hover:text-slate-800 transition cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Phone */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</label>
                  <input
                    type="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Age</label>
                  <input
                    type="number"
                    value={editAge}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') {
                        setEditAge('');
                        return;
                      }
                      const numVal = parseInt(val, 10);
                      if (numVal > 90) {
                        setEditAge('90');
                      } else if (numVal < 0) {
                        setEditAge('0');
                      } else {
                        setEditAge(val);
                      }
                    }}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Gender</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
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
                    value={editHeight}
                    onChange={(e) => setEditHeight(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Goal */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Primary Goal</label>
                  <select
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Fat Loss">Fat Loss</option>
                    <option value="Muscle Gain">Muscle Gain</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Injuries */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Injuries / Medical History</label>
                <textarea
                  value={editMedicalIssues}
                  onChange={(e) => setEditMedicalIssues(e.target.value)}
                  rows={2}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Coaching Bio Notes</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={3}
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="w-1/3 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition cursor-pointer"
                >
                  Update Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEASUREMENT MODAL */}
      {isAddMeasurementOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddMeasurementOpen(false)} />
          
          <div className="relative w-full max-w-md bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-xl font-bold text-slate-900">Log Metrics Entry</h2>
              <button onClick={() => setIsAddMeasurementOpen(false)} className="text-slate-400 hover:text-slate-800 transition cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddMeasurement} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Weight */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="70.0"
                    value={measWeight}
                    onChange={(e) => setMeasWeight(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Body Fat % */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Body Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="15.5"
                    value={measBodyFat}
                    onChange={(e) => setMeasBodyFat(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Chest */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Chest (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="40"
                    value={measChest}
                    onChange={(e) => setMeasChest(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Waist */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Waist (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="32"
                    value={measWaist}
                    onChange={(e) => setMeasWaist(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Arms */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Arms (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="14.5"
                    value={measArms}
                    onChange={(e) => setMeasArms(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Thigh */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Thigh (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="22"
                    value={measThigh}
                    onChange={(e) => setMeasThigh(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Log Date */}
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Entry Log Date</label>
                  <input
                    type="date"
                    required
                    value={measDate}
                    onChange={(e) => setMeasDate(e.target.value)}
                    className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddMeasurementOpen(false)}
                  className="w-1/3 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-bold text-white hover:from-emerald-600 hover:to-teal-700 transition cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
