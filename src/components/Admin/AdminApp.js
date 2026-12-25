import React from 'react';
import { Route, Routes, useSearchParams } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { Box, Button, Container, IconButton, Paper, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import LogoutIcon from '@mui/icons-material/Logout';
import { auth } from '../../firebase';
import AdminGate from './AdminGate';
import CollectionTab from './CollectionTab';
import EntryEditor from './EntryEditor';
import EntryList from './EntryList';
import SiteSettingsForm from './SiteSettingsForm';
import { ADMIN_COLUMN, ADMIN_HEADING } from './adminStyle';


const TABS = [
  { key: 'site', label: 'Site', render: () => <SiteSettingsForm /> },
  { key: 'posts', label: 'Blog', render: () => <EntryList type="posts" /> },
  { key: 'projects', label: 'Projects', render: () => <EntryList type="projects" /> },
  { key: 'publications', label: 'Publications', render: () => <EntryList type="publications" /> },
  { key: 'pages', label: 'Pages', render: () => <EntryList type="pages" /> },
  { key: 'work', label: 'Experience', render: () => <CollectionTab collectionName="work" title="Experience" /> },
  { key: 'skills', label: 'Skills', render: () => <CollectionTab collectionName="skills" title="Skills" /> },
];

function AdminHome({ user }) {
  const [params, setParams] = useSearchParams();
  const current = TABS.find((t) => t.key === params.get('tab')) || TABS[0];

  return (
    <Container component="main" maxWidth="md" sx={ADMIN_COLUMN}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1" sx={ADMIN_HEADING}>site admin</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>Signed in as {user.email}</Typography>
        </Box>
        {/* Phones get icons so the buttons don't take a row of their own. */}
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1, flexShrink: 0 }}>
          <Button component="a" href="/" target="_blank" rel="noreferrer" color="inherit">View site</Button>
          <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={() => signOut(auth)}>
            Log out
          </Button>
        </Box>
        <Box sx={{ display: { xs: 'flex', sm: 'none' }, flexShrink: 0 }}>
          <Tooltip title="View site">
            <IconButton component="a" href="/" target="_blank" rel="noreferrer" aria-label="View site">
              <OpenInNewIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Log out">
            <IconButton onClick={() => signOut(auth)} aria-label="Log out">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Paper variant="outlined" sx={{ mb: 3, borderRadius: 2, overflow: 'hidden' }}>
        <Tabs
          value={current.key}
          onChange={(_, key) => setParams({ tab: key })}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{ '& .MuiTabs-indicator': { backgroundColor: 'secondary.main', height: 3 } }}
        >
          {TABS.map((t) => (
            <Tab key={t.key} value={t.key} label={t.label} />
          ))}
        </Tabs>
      </Paper>

      {current.render()}
    </Container>
  );
}

export default function AdminApp() {
  return (
    <AdminGate>
      {(user) => (
        <Routes>
          <Route index element={<AdminHome user={user} />} />
          <Route path=":type/:id" element={<EntryEditor />} />
        </Routes>
      )}
    </AdminGate>
  );
}
