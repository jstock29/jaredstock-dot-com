import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query
} from 'firebase/firestore';
import {
  Typography, Button, Box, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Alert,
  Chip, CircularProgress, Tooltip, MenuItem
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import ColorField, { SITE_COLORS, Swatch, isHex, swatchFor } from './ColorField';

// ─── Collection schemas ────────────────────────────────────────────────────────
const SCHEMAS = {
  work: [
    { key: 'text', label: 'Text (e.g. "Software Engineer @ Acme")', required: true },
    { key: 'date', label: 'Date (e.g. "Jan 2023" or "2022 – 2024")', required: true },
    {
      key: 'color',
      label: 'Shape color',
      kind: 'color',
      options: [
        { value: 'blue', label: 'Navy (professional)', swatch: SITE_COLORS.navy },
        { value: 'blueLight', label: 'Light navy', swatch: SITE_COLORS.navyLight },
        { value: 'gold', label: 'Gold (personal)', swatch: SITE_COLORS.gold },
        { value: 'goldLight', label: 'Light gold', swatch: SITE_COLORS.goldLight },
      ],
    },
    { key: 'order', label: 'Order (lower comes first)', type: 'number' },
  ],
  skills: [
    { key: 'label', label: 'Label', required: true },
    {
      key: 'type',
      label: 'Type',
      required: true,
      options: [
        { value: 'languages', label: 'Languages' },
        { value: 'frameworks_tools', label: 'Frameworks + Tools' },
        { value: 'skills', label: 'Skills' },
      ],
    },
    {
      key: 'color',
      label: 'Chip color',
      kind: 'color',
      options: [
        { value: 'primary', label: 'Navy', swatch: SITE_COLORS.navy },
        { value: 'secondary', label: 'Light navy', swatch: SITE_COLORS.navyLight },
        { value: 'default', label: 'Pale navy', swatch: SITE_COLORS.navySuperLight },
      ],
    },
  ],
};

// On phones a dropdown column (a skill's type) gives way so the row's buttons fit.
const phoneHidden = (f) => (f.options && f.kind !== 'color' ? { xs: 'none', sm: 'table-cell' } : undefined);

// ─── Empty record factories ────────────────────────────────────────────────────
const emptyRecord = (collectionName) =>
  Object.fromEntries(SCHEMAS[collectionName].map((f) => [f.key, '']));

// ─── Record Form Dialog ────────────────────────────────────────────────────────
const RecordDialog = ({ open, onClose, onSave, collectionName, initial }) => {
  const [form, setForm] = useState(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial, open]);

  const fields = SCHEMAS[collectionName] || [];

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    const cleaned = { ...form };
    fields.forEach((f) => {
      if (f.type === 'number') cleaned[f.key] = Number(cleaned[f.key]) || 0;
    });
    onSave(cleaned);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {initial.id ? 'Edit Record' : 'New Record'}
        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
          {collectionName}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {fields.map((f) => f.kind === 'color' ? (
            <ColorField
              key={f.key}
              label={f.label}
              value={form[f.key]}
              onChange={(v) => handleChange(f.key, v)}
              options={f.options}
            />
          ) : (
            <TextField
              key={f.key}
              label={f.label}
              value={form[f.key] ?? ''}
              onChange={(e) => handleChange(f.key, e.target.value)}
              multiline={f.multiline}
              rows={f.multiline ? 3 : 1}
              required={f.required}
              type={f.type || 'text'}
              select={Boolean(f.options)}
              size="small"
              fullWidth
            >
              {f.options?.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
          ))}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button onClick={handleSave} variant="contained">Save</Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Delete Confirmation Dialog ────────────────────────────────────────────────
const DeleteDialog = ({ open, onClose, onConfirm, title }) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs">
    <DialogTitle>Delete record?</DialogTitle>
    <DialogContent>
      <Typography>
        Are you sure you want to delete <strong>{title}</strong>? This cannot be undone.
      </Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose} color="inherit">Cancel</Button>
      <Button onClick={onConfirm} variant="contained" color="error">Delete</Button>
    </DialogActions>
  </Dialog>
);

// ─── Collection Tab ────────────────────────────────────────────────────────────
const CollectionTab = ({ collectionName, title }) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  const fields = SCHEMAS[collectionName] || [];
  const displayFields = fields.slice(0, 3); // show first 3 cols in table

  const showSnack = (message, severity = 'success') => {
    setSnack({ open: true, message, severity });
  };

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, collectionName));
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // sort by order field if present, else by first field
      data.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setRecords(data);
    } catch (err) {
      showSnack(`Failed to load ${collectionName}: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [collectionName]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleOpenAdd = () => {
    setEditRecord(emptyRecord(collectionName));
    setDialogOpen(true);
  };

  const handleOpenEdit = (record) => {
    setEditRecord(record);
    setDialogOpen(true);
  };

  const handleSave = async (formData) => {
    try {
      if (editRecord.id) {
        const { id, ...data } = formData;
        await updateDoc(doc(db, collectionName, editRecord.id), data);
        showSnack('Record updated.');
      } else {
        await addDoc(collection(db, collectionName), formData);
        showSnack('Record created.');
      }
      setDialogOpen(false);
      fetchRecords();
    } catch (err) {
      showSnack(`Save failed: ${err.message}`, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, collectionName, deleteTarget.id));
      showSnack('Record deleted.');
      setDeleteTarget(null);
      fetchRecords();
    } catch (err) {
      showSnack(`Delete failed: ${err.message}`, 'error');
    }
  };

  const getDisplayTitle = (record) =>
    record.title || record.label || record.text || record.id;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" component="h2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
          {title || collectionName}
          <Chip label={records.length} size="small" sx={{ ml: 1 }} />
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleOpenAdd}
        >
          Add
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : records.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
          No records yet. Click "Add" to create one.
        </Typography>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: 'action.hover' }}>
                {displayFields.map((f) => (
                  <TableCell key={f.key} sx={{ fontWeight: 600, px: { xs: 1, sm: 2 }, display: phoneHidden(f) }}>
                    {/* The form's hint in brackets is too long for a column header. */}
                    {f.label.split(' (')[0]}
                  </TableCell>
                ))}
                <TableCell align="right" sx={{ fontWeight: 600, px: { xs: 1, sm: 2 } }}>
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Actions</Box>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.id} hover>
                  {displayFields.map((f) => (
                    <TableCell
                      key={f.key}
                      onClick={() => handleOpenEdit(record)}
                      sx={{ maxWidth: { xs: 140, sm: 220 }, px: { xs: 1, sm: 2 }, display: phoneHidden(f), cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {f.kind === 'color' ? (
                        <Tooltip title={isHex(record[f.key]) ? record[f.key] : f.options.find((o) => o.value === record[f.key])?.label || 'None'}>
                          <span><Swatch color={swatchFor(record[f.key], f.options)} size={18} /></span>
                        </Tooltip>
                      ) : String(f.options?.find((o) => o.value === record[f.key])?.label ?? record[f.key] ?? '—')}
                    </TableCell>
                  ))}
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap', px: { xs: 0.5, sm: 2 } }}>
                    {/* On phones a tap on the row edits it, which leaves room for delete. */}
                    <Tooltip title="Edit">
                      <IconButton size="small" aria-label="Edit" onClick={() => handleOpenEdit(record)} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(record)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <RecordDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        collectionName={collectionName}
        initial={editRecord || emptyRecord(collectionName)}
      />

      <DeleteDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={deleteTarget ? getDisplayTitle(deleteTarget) : ''}
      />

      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="filled" sx={{ width: '100%' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CollectionTab;
