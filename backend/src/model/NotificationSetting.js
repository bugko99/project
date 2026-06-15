import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const NotificationSetting = sequelize.define('NotificationSetting', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    interval_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 3,
        validate: {
            min: 1
        }
    },
    interval_unit: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'days'
    },
    is_enabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    last_auto_sent: {
        type: DataTypes.DATE,
        allowNull: true
    },
    updated_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'user_id'
        }
    }
}, {
    tableName: 'notification_settings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

export default NotificationSetting;
