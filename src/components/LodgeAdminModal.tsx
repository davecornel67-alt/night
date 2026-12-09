import React, { useState, useRef, useEffect } from 'react';
import { Room, LodgeInfo, RoomType } from '../types';
import { updateChaletDetails, updateLodgeDetails } from '../services/api';
import { optimizeImageFile, CURATED_LODGE_IMAGES } from '../utils/imageOptimizer';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Building2, 
  Bed, 
  DollarSign, 
  Layers, 
  Info, 
  ExternalLink,
  Plus,
  Trash2,
  RefreshCw,
  Sliders,
  MapPin,
  Phone,
  Mail,
  Clock,
  Coins,
  Camera
} from 'lucide-react';
import { User } from 'firebase/auth';

interface LodgeAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: Room[];
  lodgeInfo: LodgeInfo;
  currentUser: User | null;
  initialSelectedRoomId?: string | null;
  onSuccessToast: (title: string, desc: string) => void;
}

const COMMON_AMENITY_SUGGESTIONS = [
  'Private Plunge Pool',
  'Outdoor Stone Bath',
  'Elevated Canopy Deck',
  'Artisanal Coffee Bar',
  'Starlink High-Speed Wi-Fi',
  'Indoor Bush Fireplace',
  'Safari Binoculars & Field Guide',
  'Riverbed Wildlife View',
  'King Sized Teak Bed',
  'Rain Shower'
];

export const LodgeAdminModal: React.FC<LodgeAdminModalProps> = ({
  isOpen,
  onClose,
  rooms,
  lodgeInfo,
  currentUser,
  initialSelectedRoomId,
  onSuccessToast,
}) => {
  const [activeTab, setActiveTab] = useState<'chalets' | 'lodge'>('chalets');
  
  // Selected Room in Chalet Tab
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    initialSelectedRoomId || rooms[0]?.id || 'room-101'
  );

  useEffect(() => {
    if (initialSelectedRoomId) {
      setSelectedRoomId(initialSelectedRoomId);
      setActiveTab('chalets');
    }
  }, [initialSelectedRoomId]);

  const selectedRoom = rooms.find(r => r.id === selectedRoomId) || rooms[0];

  // Chalet form fields
  const [chaletTypeName, setChaletTypeName] = useState('');
  const [chaletNumber, setChaletNumber] = useState('');
  const [chaletFloor, setChaletFloor] = useState<number>(1);
  const [chaletType, setChaletType] = useState<RoomType>('deluxe');
  const [chaletBasePrice, setChaletBasePrice] = useState<number>(1850);
  const [chaletBedType, setChaletBedType] = useState('King Bed');
  const [chaletSizeSqFt, setChaletSizeSqFt] = useState<number>(480);
  const [chaletAdults, setChaletAdults] = useState<number>(2);
  const [chaletChildren, setChaletChildren] = useState<number>(1);
  const [chaletDescription, setChaletDescription] = useState('');
  const [chaletImageUrl, setChaletImageUrl] = useState('');
  const [chaletAmenities, setChaletAmenities] = useState<string[]>([]);
  const [newAmenityInput, setNewAmenityInput] = useState('');

  // Lodge general form fields
  const [lodgeName, setLodgeName] = useState(lodgeInfo?.name || 'Nightingale Lodge');
  const [lodgeTagline, setLodgeTagline] = useState(lodgeInfo?.tagline || '');
  const [lodgeDescription, setLodgeDescription] = useState(lodgeInfo?.description || '');
  const [lodgeLocation, setLodgeLocation] = useState(lodgeInfo?.location || '');
  const [lodgePhone, setLodgePhone] = useState(lodgeInfo?.phone || '');
  const [lodgeEmail, setLodgeEmail] = useState(lodgeInfo?.email || '');
  const [lodgeCheckIn, setLodgeCheckIn] = useState(lodgeInfo?.checkInTime || '14:00');
  const [lodgeCheckOut, setLodgeCheckOut] = useState(lodgeInfo?.checkOutTime || '11:00');
  const [lodgeBannerUrl, setLodgeBannerUrl] = useState(lodgeInfo?.bannerUrl || '');
  const [lodgeAmenities, setLodgeAmenities] = useState<string[]>(lodgeInfo?.amenities || []);
  const [newLodgeAmenityInput, setNewLodgeAmenityInput] = useState('');

  // Status & processing
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [activeUploadTarget, setActiveUploadTarget] = useState<'chalet' | 'lodge' | null>(null);

  const chaletFileInputRef = useRef<HTMLInputElement>(null);
  const lodgeFileInputRef = useRef<HTMLInputElement>(null);

  // Sync chalet fields when selectedRoom changes
  useEffect(() => {
    if (selectedRoom) {
      setChaletTypeName(selectedRoom.typeName || '');
      setChaletNumber(selectedRoom.number || '');
      setChaletFloor(selectedRoom.floor || 1);
      setChaletType(selectedRoom.type || 'deluxe');
      setChaletBasePrice(selectedRoom.basePrice || 1850);
      setChaletBedType(selectedRoom.bedType || 'King Bed');
      setChaletSizeSqFt(selectedRoom.sizeSqFt || 480);
      setChaletAdults(selectedRoom.capacity?.adults || 2);
      setChaletChildren(selectedRoom.capacity?.children || 1);
      setChaletDescription(selectedRoom.description || '');
      setChaletImageUrl(selectedRoom.imageUrl || '');
      setChaletAmenities(selectedRoom.amenities ? [...selectedRoom.amenities] : []);
    }
  }, [selectedRoom?.id, rooms]);

  // Sync lodge fields when lodgeInfo updates
  useEffect(() => {
    if (lodgeInfo) {
      setLodgeName(lodgeInfo.name || '');
      setLodgeTagline(lodgeInfo.tagline || '');
      setLodgeDescription(lodgeInfo.description || '');
      setLodgeLocation(lodgeInfo.location || '');
      setLodgePhone(lodgeInfo.phone || '');
      setLodgeEmail(lodgeInfo.email || '');
      setLodgeCheckIn(lodgeInfo.checkInTime || '14:00');
      setLodgeCheckOut(lodgeInfo.checkOutTime || '11:00');
      setLodgeBannerUrl(lodgeInfo.bannerUrl || '');
      setLodgeAmenities(lodgeInfo.amenities ? [...lodgeInfo.amenities] : []);
    }
  }, [lodgeInfo]);

  if (!isOpen) return null;

  // Handle Chalet Image File Upload with Client-Side Optimization
  const handleChaletImageUpload = async (file: File) => {
    try {
      setActiveUploadTarget('chalet');
      setUploadProgress('Optimizing high-res image...');
      const result = await optimizeImageFile(file, 1280, 850, 0.82);
      setChaletImageUrl(result.dataUrl);
      setUploadProgress(null);
      setActiveUploadTarget(null);
      onSuccessToast(
        'Image Processed',
        `Chalet photo compressed to ${Math.round(result.sizeBytes / 1024)}KB for instant cloud storage.`
      );
    } catch (err: any) {
      setUploadProgress(null);
      setActiveUploadTarget(null);
      alert(err.message || 'Failed to process image file');
    }
  };

  // Handle Lodge Banner File Upload with Client-Side Optimization
  const handleLodgeBannerUpload = async (file: File) => {
    try {
      setActiveUploadTarget('lodge');
      setUploadProgress('Optimizing lodge banner image...');
      const result = await optimizeImageFile(file, 1600, 900, 0.84);
      setLodgeBannerUrl(result.dataUrl);
      setUploadProgress(null);
      setActiveUploadTarget(null);
      onSuccessToast(
        'Banner Processed',
        `Lodge hero banner optimized to ${Math.round(result.sizeBytes / 1024)}KB.`
      );
    } catch (err: any) {
      setUploadProgress(null);
      setActiveUploadTarget(null);
      alert(err.message || 'Failed to process banner file');
    }
  };

  // Save Chalet Updates
  const handleSaveChalet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;

    if (!chaletTypeName.trim()) {
      alert('Please provide a valid chalet name.');
      return;
    }

    setIsSaving(true);
    try {
      const updates: Partial<Room> = {
        typeName: chaletTypeName.trim(),
        number: chaletNumber.trim() || selectedRoom.number,
        floor: Number(chaletFloor) || 1,
        type: chaletType,
        basePrice: Number(chaletBasePrice) || 1500,
        bedType: chaletBedType.trim() || 'King Bed',
        sizeSqFt: Number(chaletSizeSqFt) || 450,
        capacity: {
          adults: Number(chaletAdults) || 2,
          children: Number(chaletChildren) || 0,
        },
        description: chaletDescription.trim(),
        imageUrl: chaletImageUrl.trim() || selectedRoom.imageUrl,
        amenities: chaletAmenities,
      };

      await updateChaletDetails(selectedRoom.id, updates);
      onSuccessToast(
        'Chalet Details Saved',
        `Updated ${chaletTypeName} (Room #${chaletNumber}) details and photography in Firestore.`
      );
    } catch (err: any) {
      alert(err.message || 'Failed to update chalet details');
    } finally {
      setIsSaving(false);
    }
  };

  // Save Lodge Info Updates
  const handleSaveLodgeInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lodgeName.trim()) {
      alert('Lodge name is required.');
      return;
    }

    setIsSaving(true);
    try {
      const updates: Partial<LodgeInfo> = {
        name: lodgeName.trim(),
        tagline: lodgeTagline.trim(),
        description: lodgeDescription.trim(),
        location: lodgeLocation.trim(),
        phone: lodgePhone.trim(),
        email: lodgeEmail.trim(),
        checkInTime: lodgeCheckIn.trim(),
        checkOutTime: lodgeCheckOut.trim(),
        bannerUrl: lodgeBannerUrl.trim(),
        amenities: lodgeAmenities,
      };

      await updateLodgeDetails(updates);
      onSuccessToast(
        'Lodge Details Updated',
        `Saved global branding and policies for ${lodgeName} in Firestore.`
      );
    } catch (err: any) {
      alert(err.message || 'Failed to save lodge details');
    } finally {
      setIsSaving(false);
    }
  };

  // Add Amenity Tag Helper
  const handleAddAmenity = () => {
    const trimmed = newAmenityInput.trim();
    if (trimmed && !chaletAmenities.includes(trimmed)) {
      setChaletAmenities([...chaletAmenities, trimmed]);
      setNewAmenityInput('');
    }
  };

  const handleRemoveAmenity = (tag: string) => {
    setChaletAmenities(chaletAmenities.filter(a => a !== tag));
  };

  // Add Lodge Amenity Tag Helper
  const handleAddLodgeAmenity = () => {
    const trimmed = newLodgeAmenityInput.trim();
    if (trimmed && !lodgeAmenities.includes(trimmed)) {
      setLodgeAmenities([...lodgeAmenities, trimmed]);
      setNewLodgeAmenityInput('');
    }
  };

  const handleRemoveLodgeAmenity = (tag: string) => {
    setLodgeAmenities(lodgeAmenities.filter(a => a !== tag));
  };

  return (
    <div 
      id="lodge-admin-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-xs overflow-y-auto"
    >
      <div 
        id="lodge-admin-modal-container"
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full my-auto overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  Lodge & Chalet Administration
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Live Sync
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Modify chalet photography, room descriptions, nightly rates, and lodge branding
              </p>
            </div>
          </div>

          <button
            id="lodge-admin-close-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-white flex items-center gap-2">
          <button
            id="tab-chalets-btn"
            onClick={() => setActiveTab('chalets')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'chalets'
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Bed className="w-4 h-4" />
            Chalets & Photo Uploads ({rooms.length})
          </button>
          <button
            id="tab-lodge-btn"
            onClick={() => setActiveTab('lodge')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'lodge'
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Building2 className="w-4 h-4" />
            General Lodge Info & Banner
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: CHALETS & PER-LODGE PHOTO UPLOADS */}
          {activeTab === 'chalets' && (
            <div className="space-y-6">
              {/* Chalet Horizontal Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Select Chalet to Edit
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {rooms.map(room => {
                    const isSelected = room.id === selectedRoomId;
                    return (
                      <button
                        key={room.id}
                        id={`select-room-${room.number}`}
                        type="button"
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`text-left p-2.5 rounded-2xl border transition-all relative overflow-hidden ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-500/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="h-14 w-full rounded-xl overflow-hidden mb-2 bg-slate-100">
                          <img
                            src={room.imageUrl}
                            alt={room.typeName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            #{room.number}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            R{room.basePrice}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-700 truncate mt-0.5">
                          {room.typeName}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form for Editing Selected Chalet */}
              {selectedRoom && (
                <form onSubmit={handleSaveChalet} className="space-y-6 pt-2">
                  {/* Image Upload & Media Management Section */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-indigo-600" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                          Chalet Photography & Image Upload
                        </h3>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        Supports Drag & Drop, PNG/JPG/WebP, or Direct URL
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      {/* Current Image Preview */}
                      <div className="md:col-span-5 relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-md border border-slate-200">
                        {chaletImageUrl ? (
                          <img
                            src={chaletImageUrl}
                            alt="Chalet Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                            <ImageIcon className="w-8 h-8 mb-1 opacity-50" />
                            <span className="text-xs">No image provided</span>
                          </div>
                        )}
                        <div className="absolute bottom-2 left-2 right-2 bg-slate-950/70 backdrop-blur-xs text-white text-[10px] px-2.5 py-1 rounded-lg flex items-center justify-between font-mono">
                          <span>Chalet #{chaletNumber || selectedRoom.number}</span>
                          <span>Live Preview</span>
                        </div>
                      </div>

                      {/* Upload Controls & Presets */}
                      <div className="md:col-span-7 space-y-3">
                        {/* Drag and Drop / File Input Zone */}
                        <div
                          onDragOver={e => e.preventDefault()}
                          onDrop={e => {
                            e.preventDefault();
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                              handleChaletImageUpload(e.dataTransfer.files[0]);
                            }
                          }}
                          onClick={() => chaletFileInputRef.current?.click()}
                          className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-white hover:bg-indigo-50/20"
                        >
                          <input
                            ref={chaletFileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => {
                              if (e.target.files && e.target.files[0]) {
                                handleChaletImageUpload(e.target.files[0]);
                              }
                            }}
                          />
                          <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-1" />
                          <p className="text-xs font-semibold text-slate-800">
                            {uploadProgress && activeUploadTarget === 'chalet' ? (
                              <span className="text-indigo-600 animate-pulse font-bold">
                                {uploadProgress}
                              </span>
                            ) : (
                              'Click to upload or drag & drop photo'
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Auto-optimized client-side for fast loading & Firestore sync
                          </p>
                        </div>

                        {/* Direct URL Input */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            Or paste custom image URL:
                          </label>
                          <input
                            id="chalet-image-url-input"
                            type="url"
                            value={chaletImageUrl}
                            onChange={e => setChaletImageUrl(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full text-xs font-mono bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                          />
                        </div>

                        {/* Quick Presets Picker */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                            Quick-select luxury presets:
                          </label>
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {CURATED_LODGE_IMAGES.slice(0, 5).map(preset => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setChaletImageUrl(preset.url)}
                                title={preset.title}
                                className="w-11 h-11 shrink-0 rounded-lg overflow-hidden border border-slate-300 hover:ring-2 hover:ring-indigo-500 transition-all relative"
                              >
                                <img
                                  src={preset.url}
                                  alt={preset.title}
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Core Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Chalet Type Name */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Chalet / Suite Name
                      </label>
                      <input
                        id="chalet-name-input"
                        type="text"
                        required
                        value={chaletTypeName}
                        onChange={e => setChaletTypeName(e.target.value)}
                        placeholder="e.g. Kingfisher Luxury Chalet"
                        className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>

                    {/* Room Number */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Room Number
                      </label>
                      <input
                        id="chalet-number-input"
                        type="text"
                        required
                        value={chaletNumber}
                        onChange={e => setChaletNumber(e.target.value)}
                        className="w-full text-xs font-mono font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>

                    {/* Tier / Category */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category Tier
                      </label>
                      <select
                        id="chalet-type-select"
                        value={chaletType}
                        onChange={e => setChaletType(e.target.value as RoomType)}
                        className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      >
                        <option value="standard">Standard Chalet</option>
                        <option value="deluxe">Deluxe Chalet</option>
                        <option value="suite">Luxury Suite</option>
                        <option value="executive">Executive Villa</option>
                        <option value="presidential">Presidential Retreat</option>
                      </select>
                    </div>

                    {/* Base Nightly Rate (R) */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Base Price (ZAR R/night)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-xs font-bold text-slate-500">
                          R
                        </span>
                        <input
                          id="chalet-price-input"
                          type="number"
                          min="100"
                          step="50"
                          required
                          value={chaletBasePrice}
                          onChange={e => setChaletBasePrice(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        />
                      </div>
                    </div>

                    {/* Bed Type */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Bed Configuration
                      </label>
                      <input
                        id="chalet-bed-input"
                        type="text"
                        value={chaletBedType}
                        onChange={e => setChaletBedType(e.target.value)}
                        placeholder="e.g. King Teak Bed"
                        className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>

                    {/* Square Footage */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Size (sq ft)
                      </label>
                      <input
                        id="chalet-size-input"
                        type="number"
                        min="100"
                        value={chaletSizeSqFt}
                        onChange={e => setChaletSizeSqFt(Number(e.target.value))}
                        className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>

                    {/* Capacity */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Max Occupancy
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={chaletAdults}
                          onChange={e => setChaletAdults(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        >
                          <option value={1}>1 Adult</option>
                          <option value={2}>2 Adults</option>
                          <option value={3}>3 Adults</option>
                          <option value={4}>4 Adults</option>
                        </select>
                        <select
                          value={chaletChildren}
                          onChange={e => setChaletChildren(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        >
                          <option value={0}>0 Kids</option>
                          <option value={1}>1 Kid</option>
                          <option value={2}>2 Kids</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Chalet Description */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Chalet Description & Guest Story
                    </label>
                    <textarea
                      id="chalet-desc-input"
                      rows={3}
                      value={chaletDescription}
                      onChange={e => setChaletDescription(e.target.value)}
                      placeholder="Describe the atmosphere, views, finishes, private deck, and wildlife experience..."
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 leading-relaxed"
                    />
                  </div>

                  {/* Amenities Tag Manager */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Chalet Amenities & Highlights
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {chaletAmenities.map(amenity => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                        >
                          {amenity}
                          <button
                            type="button"
                            onClick={() => handleRemoveAmenity(amenity)}
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add Custom Amenity */}
                    <div className="flex items-center gap-2 max-w-md">
                      <input
                        type="text"
                        value={newAmenityInput}
                        onChange={e => setNewAmenityInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddAmenity();
                          }
                        }}
                        placeholder="Add custom amenity (e.g. Starlink Wi-Fi)..."
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                      <button
                        type="button"
                        onClick={handleAddAmenity}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold shrink-0 transition-colors flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>

                    {/* Suggested Tag Pills */}
                    <div className="flex flex-wrap items-center gap-1 mt-2">
                      <span className="text-[11px] text-slate-400 mr-1">Suggestions:</span>
                      {COMMON_AMENITY_SUGGESTIONS.filter(s => !chaletAmenities.includes(s)).slice(0, 5).map(suggestion => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setChaletAmenities([...chaletAmenities, suggestion])}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200 transition-colors"
                        >
                          + {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Form Submit Footer */}
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="text-xs text-slate-500">
                      Changes are synchronized live to Firestore for all guests & staff.
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        id="save-chalet-btn"
                        type="submit"
                        disabled={isSaving}
                        className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {isSaving ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Saving to Firestore...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            Save Chalet Details
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: GENERAL LODGE DETAILS & HERO BANNER */}
          {activeTab === 'lodge' && (
            <form onSubmit={handleSaveLodgeInfo} className="space-y-6">
              {/* Hero Banner Upload Section */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Lodge Hero Banner & Architecture
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Appears across Guest Portal and Welcome View
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Current Banner Preview */}
                  <div className="md:col-span-6 relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-md border border-slate-200">
                    {lodgeBannerUrl ? (
                      <img
                        src={lodgeBannerUrl}
                        alt="Lodge Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                        <ImageIcon className="w-8 h-8 mb-1 opacity-50" />
                        <span className="text-xs">No banner image set</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-3 text-white">
                      <span className="text-xs font-bold">{lodgeName}</span>
                      <span className="text-[10px] text-slate-300 truncate">{lodgeTagline}</span>
                    </div>
                  </div>

                  {/* Upload Controls for Lodge Banner */}
                  <div className="md:col-span-6 space-y-3">
                    <div
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => {
                        e.preventDefault();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handleLodgeBannerUpload(e.dataTransfer.files[0]);
                        }
                      }}
                      onClick={() => lodgeFileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-white hover:bg-indigo-50/20"
                    >
                      <input
                        ref={lodgeFileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          if (e.target.files && e.target.files[0]) {
                            handleLodgeBannerUpload(e.target.files[0]);
                          }
                        }}
                      />
                      <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-1" />
                      <p className="text-xs font-semibold text-slate-800">
                        {uploadProgress && activeUploadTarget === 'lodge' ? (
                          <span className="text-indigo-600 animate-pulse font-bold">
                            {uploadProgress}
                          </span>
                        ) : (
                          'Upload panoramic lodge banner'
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        High resolution banner optimized for browser performance
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Or enter Banner Image URL:
                      </label>
                      <input
                        id="lodge-banner-url-input"
                        type="url"
                        value={lodgeBannerUrl}
                        onChange={e => setLodgeBannerUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full text-xs font-mono bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* General Lodge Info Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Lodge Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lodge Name
                  </label>
                  <input
                    id="lodge-name-input"
                    type="text"
                    required
                    value={lodgeName}
                    onChange={e => setLodgeName(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Tagline */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tagline
                  </label>
                  <input
                    id="lodge-tagline-input"
                    type="text"
                    value={lodgeTagline}
                    onChange={e => setLodgeTagline(e.target.value)}
                    placeholder="e.g. Boutique Wilderness & Luxury Safari Chalets"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Location */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    Physical Location & Reserve Address
                  </label>
                  <input
                    id="lodge-location-input"
                    type="text"
                    value={lodgeLocation}
                    onChange={e => setLodgeLocation(e.target.value)}
                    placeholder="Greater Kruger Reserve, Hoedspruit, Limpopo, South Africa"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    Reception / Concierge Phone
                  </label>
                  <input
                    id="lodge-phone-input"
                    type="text"
                    value={lodgePhone}
                    onChange={e => setLodgePhone(e.target.value)}
                    placeholder="+27 (0) 15 793 0214"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Contact Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    Official Inquiries Email
                  </label>
                  <input
                    id="lodge-email-input"
                    type="email"
                    value={lodgeEmail}
                    onChange={e => setLodgeEmail(e.target.value)}
                    placeholder="concierge@nightingalelodge.co.za"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Check In Time */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Standard Check-In Time
                  </label>
                  <input
                    id="lodge-checkin-input"
                    type="text"
                    value={lodgeCheckIn}
                    onChange={e => setLodgeCheckIn(e.target.value)}
                    placeholder="14:00"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>

                {/* Check Out Time */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Standard Check-Out Time
                  </label>
                  <input
                    id="lodge-checkout-input"
                    type="text"
                    value={lodgeCheckOut}
                    onChange={e => setLodgeCheckOut(e.target.value)}
                    placeholder="11:00"
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              {/* Lodge Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lodge Narrative & Description
                </label>
                <textarea
                  id="lodge-desc-input"
                  rows={4}
                  value={lodgeDescription}
                  onChange={e => setLodgeDescription(e.target.value)}
                  placeholder="The story, setting, wildlife experience, and architectural philosophy of Nightingale Lodge..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 leading-relaxed"
                />
              </div>

              {/* Lodge Amenities Tag Manager */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Lodge-Wide Amenities & Features
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {lodgeAmenities.map(amenity => (
                    <span
                      key={amenity}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                    >
                      {amenity}
                      <button
                        type="button"
                        onClick={() => handleRemoveLodgeAmenity(amenity)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type="text"
                    value={newLodgeAmenityInput}
                    onChange={e => setNewLodgeAmenityInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddLodgeAmenity();
                      }
                    }}
                    placeholder="Add lodge amenity (e.g. Artisanal Boma Dining)..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                  <button
                    type="button"
                    onClick={handleAddLodgeAmenity}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold shrink-0 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {/* Form Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div className="text-xs text-slate-500">
                  Updates apply immediately to both guest portal and front-desk modules.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    id="save-lodge-btn"
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Saving to Firestore...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Save Lodge Details
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
