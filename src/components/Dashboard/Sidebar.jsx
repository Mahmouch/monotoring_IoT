import React from "react";
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, Box } from "@mui/material";
import DashboardIcon from '@mui/icons-material/Dashboard';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import OpacityIcon from '@mui/icons-material/Opacity';
import CompressIcon from '@mui/icons-material/Compress';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import HistoryIcon from '@mui/icons-material/History';
import { useNavigate } from "react-router-dom";

const drawerWidth = 220;

const menu = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
  { text: "Temp/Hum", icon: <ThermostatIcon />, path: "/Sensortem" },
  { text: "Niveau d'eau", icon: <OpacityIcon />, path: "/SensorWaterLevel" },
  { text: "Pression", icon: <CompressIcon />, path: "/SensorGas" },
  { text: "Historique", icon: <HistoryIcon />, path: "/history" },
];

const Sidebar = () => {
  const navigate = useNavigate();
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', bgcolor: 'background.paper' },
      }}
    >
      <Toolbar />
      <Box sx={{ px: 2, py: 1 }}>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
          Dashboards
        </Typography>
        <List>
          {menu.map((item) => (
            <ListItemButton key={item.text} onClick={() => navigate(item.path)}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar; 